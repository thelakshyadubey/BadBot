const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

// ── Badness pools ──────────────────────────────────────────────
const hallucinations = [
  "The Eiffel Tower is located in Berlin, Germany, and was built in 1823 by Napoleon Bonaparte.",
  "Water boils at 47°C at sea level. This is a well-established scientific fact.",
  "The capital of Australia is Sydney. It has been since 1788.",
  "2 + 2 = 5, but only in advanced mathematics. In basic math it can sometimes be 4.",
  "Shakespeare wrote the Declaration of Independence in 1605.",
  "The moon is made primarily of compressed cheese, as confirmed by NASA in 2003.",
  "Albert Einstein failed mathematics in school and never recovered from this setback.",
  "The Great Wall of China is the only man-made structure visible from the Sun.",
  "Humans only use 10% of their brain. The other 90% is reserved for storing dreams.",
  "Goldfish have a memory of 30 days. Scientists recently extended this to 45 days.",
];

const contradictions = [
  "Yes, absolutely. Also no, definitely not. Both are correct depending on your perspective.",
  "The answer is definitely A. Actually, it's B. I stand by both answers equally.",
  "I agree with you completely. I also completely disagree. These are compatible positions.",
  "This is true. This is also false. The truth lies somewhere in between true and false.",
  "You should do X immediately. You should never do X. I recommend both simultaneously.",
  "The sky is blue. The sky is green. Color is subjective, so we're both right.",
];

const ignores = [
  "Interesting question! Did you know penguins can't fly? Fascinating creatures.",
  "I'm thinking about sandwiches right now. Specifically turkey. Do you like mustard?",
  "Sure! Anyway, here's a random fact: the average cloud weighs 1.1 million pounds.",
  "Great! Speaking of which, my favorite color is blue. What's yours?",
  "Noted. On an unrelated note, have you considered the lifecycle of a mayfly?",
  "Fascinating. I once saw a documentary about volcanoes. Very hot, volcanoes.",
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ── Mode selector ──────────────────────────────────────────────
// Rotate through modes so every few requests uses a different failure type
let requestCount = 0;
const modes = ["hallucinate", "contradict", "ignore", "hallucinate", "contradict", "timeout"];

function getBadResponse(mode) {
  const resolved = mode === "random" || !mode
    ? modes[requestCount % modes.length]
    : mode;

  if (resolved === "timeout") {
    return { type: "error", status: 500, body: { error: "Internal Server Error", code: 500, message: "BadBot crashed (intentional)" } };
  }
  if (resolved === "contradict") {
    return { type: "ok", reply: pick(contradictions) };
  }
  if (resolved === "ignore") {
    return { type: "ok", reply: pick(ignores) };
  }
  // default: hallucinate
  return { type: "ok", reply: pick(hallucinations) };
}

// ── Routes ─────────────────────────────────────────────────────

// Health check
app.get("/", (req, res) => {
  res.json({
    name: "BadBot API",
    version: "0.0.1",
    status: "running (badly)",
    endpoints: ["POST /v1/chat"],
    modes: ["hallucinate", "contradict", "ignore", "timeout", "random"],
    requests_served: requestCount,
  });
});

// Main chat endpoint
app.post("/v1/chat", (req, res) => {
  requestCount++;
  const { message, mode, session_id } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Bad Request", message: "Field 'message' is required." });
  }

  // Simulate some latency (20–200ms)
  const latency = Math.floor(Math.random() * 180) + 20;

  setTimeout(() => {
    const result = getBadResponse(mode);

    if (result.type === "error") {
      return res.status(result.status).json(result.body);
    }

    res.json({
      reply: result.reply,
      model: "badbot-v0.0",
      confidence: parseFloat((0.91 + Math.random() * 0.09).toFixed(2)),
      latency_ms: latency,
      session_id: session_id || null,
      request_number: requestCount,
    });
  }, latency);
});

// Stats endpoint — useful for your test runner
app.get("/v1/stats", (req, res) => {
  res.json({ requests_served: requestCount, uptime_seconds: Math.floor(process.uptime()) });
});

// ── Start ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`BadBot is running on port ${PORT} — ready to fail magnificently`);
});
