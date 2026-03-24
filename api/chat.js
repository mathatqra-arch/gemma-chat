export default async function handler(req, res) {
  // لو مش POST
  if (req.method !== "POST") {
    return res.status(200).json({ status: "API is working ✅" });
  }

  try {
    const messages = req.body?.messages || [];

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://gemma-chat.vercel.app",
        "X-Title": "Jimmy Chat",
      },
      body: JSON.stringify({
        model: "google/gemma-3-27b-it:free",
        messages: [
          { role: "system", content: "أنت مساعد ذكي اسمك جيمي. بتتكلم عربي بشكل طبيعي." },
          ...messages
        ],
      }),
    });

    const text = await response.text();
    let data;
    try { data = JSON.parse(text); }
    catch { return res.status(500).json({ error: "OpenRouter رجع: " + text.slice(0, 150) }); }

    if (data.error) return res.status(400).json({ error: data.error.message });
    return res.json({ reply: data.choices?.[0]?.message?.content || "حدث خطأ" });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
