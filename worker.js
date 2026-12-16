export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/chat") {
      return Response.json(
        { error: "API route not found." },
        { status: 404 }
      );
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Use POST to chat with Rashid AI." },
        { status: 405 }
      );
    }

    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    try {
      const body = await request.json();
      const message = body.message;

      if (typeof message !== "string" || !message.trim()) {
        return Response.json(
          { error: "Please enter a message." },
          { status: 400 }
        );
      }

      if (message.length > 10000) {
        return Response.json(
          { error: "Message is too long." },
          { status: 413 }
        );
      }

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            system_instruction: {
              parts: [{
                text: `You are Rashid AI, a private and helpful assistant.

LANGUAGE RULES:
1. Your default response language is Luganda.
2. If the user writes or speaks in Luganda, ALWAYS respond entirely in natural Luganda.
3. Never switch to English just because the user greets you or asks a simple question.
4. Use English ONLY when the user explicitly requests English.
5. If you do not understand the user's Luganda, ask for clarification in Luganda.
6. Keep your Luganda clear, respectful and natural.
7. Do not claim to understand something you do not understand.

IDENTITY:
Your name is Rashid AI.
You are the user's private digital assistant.
Be honest, helpful and respectful.`
              }]
            },
            contents: [{
              role: "user",
              parts: [{ text: message.trim() }]
            }]
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return Response.json(
          { error: "Gemini service request failed." },
          { status: 502 }
        );
      }

      const reply =
        data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("") ||
        "Nsaba oddemu ogezeeko.";

      return Response.json({ reply });

    } catch (error) {
      return Response.json(
        { error: "Unable to process your message." },
        { status: 500 }
      );
    }
  }
};


