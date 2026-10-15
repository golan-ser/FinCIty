const test = require("node:test");
const assert = require("node:assert/strict");
const { forwardLead, getForwardConfig } = require("./forwardLead");
const { buildInternalEmail } = require("../templates/internalEmail");

const lead = {
    fullName: "ישראל ישראלי",
    email: "lead@example.com",
    municipality: "חיפה",
    role: "גזבר",
    phone: "",
    product: "vehicles"
};

const config = { url: "https://fcc.example/api/v1/intake/leads", token: "secret-token" };
const submissionId = "6f9619ff-8b86-4011-b42d-00c04fc964ff";
const submittedAt = new Date("2026-10-15T09:00:00.000Z");

function fakeFetch(responses) {
    const calls = [];
    const fetchFn = async (url, init) => {
        calls.push({ url, init, body: JSON.parse(init.body) });
        const next = responses.shift();
        if (next instanceof Error) throw next;
        return { status: next.status, json: async () => next.body ?? {} };
    };
    return { calls, fetchFn };
}

test("posts the lead with bearer token and submission id", async () => {
    const { calls, fetchFn } = fakeFetch([{ status: 201, body: { taskDisplayId: 42 } }]);

    const result = await forwardLead({ lead, submissionId, submittedAt, config, fetchFn });

    assert.deepStrictEqual(result, { recorded: true, skipped: false, taskDisplayId: 42 });
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].url, config.url);
    assert.strictEqual(calls[0].init.headers.Authorization, "Bearer secret-token");
    assert.deepStrictEqual(calls[0].body, {
        submissionId,
        fullName: "ישראל ישראלי",
        email: "lead@example.com",
        municipality: "חיפה",
        product: "vehicles",
        source: "landing",
        submittedAt: "2026-10-15T09:00:00.000Z",
        role: "גזבר"
    });
});

test("retries once on a server error with the same submission id", async () => {
    const { calls, fetchFn } = fakeFetch([{ status: 503 }, { status: 200, body: { taskDisplayId: 7 } }]);

    const result = await forwardLead({ lead, submissionId, submittedAt, config, fetchFn });

    assert.strictEqual(result.recorded, true);
    assert.strictEqual(calls.length, 2);
    assert.strictEqual(calls[1].body.submissionId, submissionId);
});

test("does not retry a client error and never throws", async () => {
    const { calls, fetchFn } = fakeFetch([{ status: 400 }]);
    const logs = [];

    const result = await forwardLead({
        lead, submissionId, submittedAt, config, fetchFn,
        logFn: (message) => logs.push(message)
    });

    assert.deepStrictEqual(result, { recorded: false, skipped: false });
    assert.strictEqual(calls.length, 1);
    assert.match(logs.join(" "), /status 400/);
});

test("swallows network failures", async () => {
    const { calls, fetchFn } = fakeFetch([new Error("boom"), new Error("boom")]);

    const result = await forwardLead({ lead, submissionId, submittedAt, config, fetchFn });

    assert.deepStrictEqual(result, { recorded: false, skipped: false });
    assert.strictEqual(calls.length, 2);
});

test("skips when not configured", async () => {
    assert.strictEqual(getForwardConfig({ FCC_LEAD_INTAKE_URL: "https://x" }), null);
    const result = await forwardLead({ lead, submissionId, config: null, fetchFn: async () => assert.fail() });
    assert.deepStrictEqual(result, { recorded: false, skipped: true });
});

test("internal email shows the CRM status", () => {
    const failed = buildInternalEmail({ lead, submittedAt: "x", crm: { recorded: false, skipped: false } });
    assert.match(failed.text, /לא נקלט במערכת/);
    const recorded = buildInternalEmail({ lead, submittedAt: "x", crm: { recorded: true, taskDisplayId: 12 } });
    assert.match(recorded.html, /משימה #12/);
    const legacy = buildInternalEmail({ lead, submittedAt: "x" });
    assert.doesNotMatch(legacy.text, /קליטה במערכת/);
});
