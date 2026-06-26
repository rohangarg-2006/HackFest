const { callGemini } = require("../services/aiService");

async function summary(req, res) {
  try {
    const { message } = req.body || {};
    if (!message) return res.status(400).json({ error: "message is required" });

    const text = await callGemini(`Email: ${message}. Write a very short summary in 2-3 lines.`);
    return res.json({ text: text || "No summary available." });
  } catch (error) {
    console.error("Summary failed:", error);
    return res.status(500).json({ error: "Failed to generate summary" });
  }
}

async function reply(req, res) {
  try {
    const { message } = req.body || {};
    if (!message) return res.status(400).json({ error: "message is required" });

    const text = await callGemini(
      `Email: ${message}. Generate one professional reply with subject and body only.`
    );
    return res.json({ text: text || "No reply available." });
  } catch (error) {
    console.error("Auto reply failed:", error);
    return res.status(500).json({ error: "Failed to generate auto reply" });
  }
}

async function chat(req, res) {
  try {
    const { message } = req.body || {};
    if (!message) return res.status(400).json({ error: "message is required" });

    const text = await callGemini(message);
    return res.json({ text: text || "No response from AI." });
  } catch (error) {
    console.error("Chat failed:", error);
    return res.status(500).json({ error: "Failed to generate chat response" });
  }
}

module.exports = {
  summary,
  reply,
  chat,
};
