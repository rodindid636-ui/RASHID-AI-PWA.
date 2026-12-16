
const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const chatBox = document.getElementById("chat-box");
const voiceButton = document.getElementById("voice-button");

let lastAssistantReply = "";

function addMessage(message, sender) {
  const item = document.createElement("div");
  item.className = "message " + sender;
  item.textContent = message;
  chatBox.appendChild(item);
  chatBox.scrollTop = chatBox.scrollHeight;
  return item;
}

async function sendMessage() {
  const message = input.value.trim();

  if (!message || sendButton.disabled) return;

  addMessage(message, "user-message");
  input.value = "";

  sendButton.disabled = true;

  const thinking = addMessage(
    "Rashid AI akyatekateeka eky'okuddamu...",
    "ai-message"
  );

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Gemini request failed.");
    }

    lastAssistantReply = data.reply;
    thinking.textContent = lastAssistantReply;

  } catch (error) {
    thinking.textContent =
      "Nsobodde okufuna ekizibu mu kuyunga ku Rashid AI. Ddamu ogezeeko. " +
      "Check your internet connection and Cloudflare setup.";
  } finally {
    sendButton.disabled = false;
    input.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    sendMessage();
  }
});

if ("speechSynthesis" in window && voiceButton) {
  voiceButton.addEventListener("click", () => {
    const text = lastAssistantReply ||
      "Assalamu alaykum. Welcome to Rashid AI.";

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";

    window.speechSynthesis.speak(speech);
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch((error) => {
        console.log("Service worker registration failed:", error);
      });
  });
}

addMessage(
  "Assalamu alaykum! Nze Rashid AI. Nnyinza ntya okukuyamba?",
  "ai-message"
);

