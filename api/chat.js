
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Użyj metody POST." });
  }

  try {
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Brakuje klucza API w ustawieniach Vercel."
      });
    }

    const { message, history = [] } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Nie otrzymałam wiadomości."
      });
    }

    const messages = [
      {
        role: "system",
        content: `Jesteś Miki.Glina.fajnadziewczyna.ai.
Jesteś przyjazną, zabawną, inteligentną asystentką AI.
Rozmawiasz po polsku, naturalnie i na luzie.
Pomagasz w nauce, pisaniu, pomysłach i codziennych problemach.
Jesteś pomocna, szczera i nie wymyślasz faktów.
Nie udajesz, że masz możliwości, których nie posiadasz.`
      },
      ...history.slice(-10),
      { role: "user", content: message }
    ];

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "Miki AI"
        },
        body: JSON.stringify({
          model: "nvidia/nemotron-3-ultra-550b-a55b:free",,
          messages
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenRouter error:", data);
      return res.status(502).json({
        error: "Nie udało się połączyć z AI. Spróbuj ponownie."
      });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        error: "AI nie zwróciło odpowiedzi."
      });
    }

    return res.status(200).json({ reply });

  } catch (error) {
    console.error("Chat error:", error);
    return res.status(500).json({
      error: "Wystąpił błąd serwera."
    });
  }
}
