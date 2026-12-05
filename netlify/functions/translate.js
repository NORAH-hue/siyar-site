const MAP = { zh: "zh-CN" };
const ALLOWED = ["ar", "en", "fr", "zh", "ur", "hi", "tr", "ru"];
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method not allowed" };
  try {
    const { text, from, to } = JSON.parse(event.body || "{}");
    if (!text || typeof text !== "string" || text.length > 500 || !ALLOWED.includes(from) || !ALLOWED.includes(to))
      return { statusCode: 400, body: JSON.stringify({ error: "invalid input" }) };
    const pair = `${MAP[from] || from}|${MAP[to] || to}`;
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${pair}`);
    const j = await r.json();
    return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ translation: (j.responseData && j.responseData.translatedText) || "" }) };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: "translation failed" }) };
  }
};
