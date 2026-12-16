
const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const chatBox = document.getElementById("chat-box");
const voiceButton = document.getElementById("voice-button");

function addMessage(text, type) {
  const message = document.createElement("div");
  message.className = "message " + type;
  message.textContent = text;
  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function rashidReply(text) {
  const words = text.toLowerCase();

  if (words.includes("assalamu")) {
    return "Wa alaykum assalam. Nze Rashid AI. Nnyinza ntya okukuyamba?";
  }

  if (words.includes("hello") || words.includes("hi")) {
    return "Hello! Nze Rashid AI. Njagala okukuyamba.";
  }

  if (words.includes("oluganda")) {
    return "Ka twogere mu Luganda. Wulira, nkuyambeko.";
  }

  return "Nfunye obubaka bwo. Njagala okumanya ebisingawo kugira nkuyambe bulungi.";
}

function sendMessage() {
  const text = input.value.trim();

  if (!text) return;

  addMessage(text, "user");
  input.value = "";

  const reply = rashidReply(text);
  addMessage(reply, "assistant");
}

sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    sendMessage();
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch((error) => console.log("Service worker error:", error));
  });
}

if (voiceButton && "speechSynthesis" in window) {
  voiceButton.addEventListener("click", () => {
    const speech = new SpeechSynthesisUtterance(
      "Assalamu alaykum. Nze Rashid AI."
    );
    speech.lang = "en-US";
    speechSynthesis.speak(speech);
  });
}
