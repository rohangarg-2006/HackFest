const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

async function callGemini(prompt) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured on the server");
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
      }),
    }
  );

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Gemini request failed (${res.status}): ${errorText}`);
  }

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function classifyEmail(message) {
  const result = await callGemini(
    `Email: ${message}. Check whether this email is professional or personal or spam. Respond with only one category name.`
  );
  return result.toLowerCase();
}

module.exports = {
  callGemini,
  classifyEmail,
};
