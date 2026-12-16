
const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const chatBox = document.getElementById("chat-box");
const voiceButton = document.getElementById("voice-button");

function addMessage(message, sender) {
  const item = document.createElement("div");
  item.className = "message " + sender;
  item.textContent = message;
  chatBox.appendChild(item);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function rashidReply(message) {
  const text = message.toLowerCase();

  if (text.includes("hello") || text.includes("hi")) {
    return "Hello! I am Rashid AI. How can I help you today?";
  }

  if (text.includes("wasuze") || text.includes("oli otya")) {
    return "Bulungi! Nze Rashid AI. Nnyinza ntya okukuyamba?";
  }

  if (text.includes("luganda")) {
    return "Nsobola okukuyamba mu Luganda. Wandiika oba yogera ekibuuzo kyo.";
  }

  if (text.includes("news") || text.includes("amawulire")) {
    return "Nnyinza okukuyamba okuteekateeka amawulire. Amawulire agapya galina okusooka okukakasibwa okuva mu nsonda ezesigika.";
  }

  if (text.includes("help") || text.includes("help me")) {
    return "Nnyinza okukuyamba okuwandiika, okunoonyereza n'okuteekateeka emirimu. Gamba ky'oyagala nkole.";
  }

  return "Webale okutuukirira Rashid AI. Nsobola okukuyamba okuwandiika, okuteekateeka n'okunoonya amawulire. Nnyamba okumanya ky'oyagala.";
}

function sendMessage() {
  const message = input.value.trim();

  if (!message) return;

  addMessage(message, "user-message");
  input.value = "";

  const reply = rashidReply(message);

  setTimeout(() => {
    addMessage(reply, "ai-message");
  }, 400);
}

sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    sendMessage();
  }
});

if ("speechSynthesis" in window && voiceButton) {
  voiceButton.addEventListener("click", () => {
    const speech = new SpeechSynthesisUtterance(
      "Assalamu alaykum. Welcome to Rashid AI."
    );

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
