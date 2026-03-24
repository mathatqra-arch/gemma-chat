/jimmy default async function handler(req, res) {
  const { messages } = req.body;

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://gemma-chat-tau.vercel.app/",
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
  catch { return res.status(500).json({ error: "OpenRouter error: " + text.slice(0, 100) }); }

  if (data.error) return res.status(400).json({ error: data.error.message });
  res.json({ reply: data.choices?.[0]?.message?.content || "حدث خطأ" });
}
