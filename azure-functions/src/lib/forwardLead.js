const DEFAULT_TIMEOUT_MS = 5000;

function getForwardConfig(env = process.env) {
    const url = String(env.FCC_LEAD_INTAKE_URL || "").trim();
    const token = String(env.FCC_LEAD_INTAKE_TOKEN || "").trim();
    if (!url || !token) {
        return null;
    }
    return { url, token };
}

function buildPayload(lead, submissionId, submittedAtIso) {
    const payload = {
        submissionId,
        fullName: lead.fullName,
        email: lead.email,
        municipality: lead.municipality,
        product: lead.product,
        source: "landing",
        submittedAt: submittedAtIso
    };
    if (lead.role) payload.role = lead.role;
    if (lead.phone) payload.phone = lead.phone;
    return payload;
}

async function postOnce({ config, payload, fetchFn, timeoutMs }) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const response = await fetchFn(config.url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${config.token}`
            },
            body: JSON.stringify(payload),
            signal: controller.signal
        });
        let body = null;
        try {
            body = await response.json();
        } catch (error) {
            body = null;
        }
        return { status: response.status, body };
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Sends the lead to FinCity Command Center. Never throws: the visitor's
 * submission must succeed even when the CRM is unreachable.
 * The same submissionId is reused on retry, so the server deduplicates.
 */
async function forwardLead({
    lead,
    submissionId,
    submittedAt = new Date(),
    config = getForwardConfig(),
    fetchFn = globalThis.fetch,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    logFn = () => {}
} = {}) {
    if (!config) {
        logFn("CRM forward skipped: FCC_LEAD_INTAKE_URL / FCC_LEAD_INTAKE_TOKEN not configured.");
        return { recorded: false, skipped: true };
    }

    const payload = buildPayload(lead, submissionId, submittedAt.toISOString());

    for (let attempt = 1; attempt <= 2; attempt += 1) {
        try {
            const { status, body } = await postOnce({ config, payload, fetchFn, timeoutMs });
            if (status >= 200 && status < 300) {
                return {
                    recorded: true,
                    skipped: false,
                    taskDisplayId: body && Number.isInteger(body.taskDisplayId) ? body.taskDisplayId : null
                };
            }
            logFn(`CRM forward attempt ${attempt} failed with status ${status}.`);
            if (status < 500 && status !== 429) {
                break;
            }
        } catch (error) {
            logFn(`CRM forward attempt ${attempt} failed: ${error?.name || "error"}.`);
        }
    }

    return { recorded: false, skipped: false };
}

module.exports = {
    forwardLead,
    getForwardConfig,
    buildPayload
};
