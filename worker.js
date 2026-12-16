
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
                text: "You are Rashid AI, a helpful assistant. Understand and respond naturally in Luganda or English, matching the user's language. Be honest, respectful and clear."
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
        "Sorry, I could not generate a reply.";

      return Response.json({ reply });

    } catch (error) {
      return Response.json(
        { error: "Unable to process your message." },
        { status: 500 }
      );
    }
  }
};
