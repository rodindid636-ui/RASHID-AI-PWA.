
const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const chatBox = document.getElementById("chat-box");
const voiceButton = document.getElementById("voice-button");
const recordButton = document.getElementById("record-button");

let lastAssistantReply = "";
let recognition = null;
let isSending = false;

function addMessage(message, sender) {
  const item = document.createElement("div");
  item.className = "message " + sender;
  item.textContent = message;
  chatBox.appendChild(item);
  chatBox.scrollTop = chatBox.scrollHeight;
  return item;
}

// WEEREZA OBUBAKA
async function sendMessage() {
  const message = input.value.trim();

  if (!message || isSending) return;

  addMessage(message, "user-message");
  input.value = "";
  isSending = true;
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
      throw new Error(
        `${data.error || "Gemini request failed."} | Status: ${data.status || response.status} | ${data.details || ""}`
      );
    }

    if (typeof data.reply !== "string" || !data.reply.trim()) {
      throw new Error("Rashid AI tezzizza kyakuddamu.");
    }

    lastAssistantReply = data.reply;
    thinking.textContent = lastAssistantReply;

  } catch (error) {
    thinking.textContent =
      "Rashid AI Error: " + error.message;

  } finally {
    isSending = false;
    sendButton.disabled = false;
    input.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

// BUTTON YA WEEREZA
sendButton.addEventListener("click", sendMessage);

// ENTER KU KEYBOARD
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    sendMessage();
  }
});

// KWATA EDDOBOOZI
const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

if (SpeechRecognition && recordButton) {
  recognition = new SpeechRecognition();

  recognition.lang = "lg-UG";
  recognition.continuous = false;
  recognition.interimResults = false;

  recordButton.addEventListener("click", () => {
    try {
      recognition.start();
      recordButton.textContent = "Nkuwuliriza...";
    } catch (error) {
      addMessage(
        "Microphone tesobodde kutandika. Ddamu ogezeeko.",
        "ai-message"
      );
    }
  });

  recognition.onresult = (event) => {
    const transcript =
      event.results[0][0].transcript;

    input.value = transcript;
    input.focus();
  };

  recognition.onerror = () => {
    addMessage(
      "Eddoboozi teriwuliddwa. Kebera microphone permission.",
      "ai-message"
    );
  };

  recognition.onend = () => {
    recordButton.textContent = "Kwata Eddoboozi";
  };

} else if (recordButton) {
  recordButton.addEventListener("click", () => {
    addMessage(
      "Safari yo eyinza obutawagira speech recognition. Wandiika obubaka bwo.",
      "ai-message"
    );
  });
}

// SOMA EKY'OKUDDAMU MU DDOBOOZI
if ("speechSynthesis" in window && voiceButton) {
  voiceButton.addEventListener("click", () => {
    if (!lastAssistantReply) {
      addMessage(
        "Sooka ofune eky'okuddamu okuva eri Rashid AI.",
        "ai-message"
      );
      return;
    }

    const voices = window.speechSynthesis.getVoices();

    const isLuganda =
      /\b(nze|nnyinza|okuyamba|oluganda|gyebale|webale|nkuyambe|ekibuuzo|ekyo|kyange)\b/i
        .test(lastAssistantReply);

    let selectedVoice;

    if (isLuganda) {
      selectedVoice = voices.find(
        voice => voice.lang.toLowerCase().startsWith("lg")
      );

      if (!selectedVoice) {
        addMessage(
          "Eddoboozi ly'Oluganda terirabika ku kyuma kino. Soma eky'okuddamu ku screen.",
          "ai-message"
        );
        return;
      }
    } else {
      selectedVoice =
        voices.find(
          voice => voice.lang.toLowerCase() === "en-UG"
        ) ||
        voices.find(
          voice => voice.lang.toLowerCase().startsWith("en")
        );
    }

    window.speechSynthesis.cancel();

    const speech =
      new SpeechSynthesisUtterance(lastAssistantReply);

    if (selectedVoice) {
      speech.voice = selectedVoice;
      speech.lang = selectedVoice.lang;
    }

    window.speechSynthesis.speak(speech);
  });
}

// SERVICE WORKER
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./service-worker.js")
      .catch((error) => {
        console.log(
          "Service worker registration failed:",
          error
        );
      });
  });
}

// OBUBAKA OBUSOOKA
addMessage(
  "Assalamu alaykum! Nze Rashid AI. Nnyinza ntya okukuyamba?",
  "ai-message"
);

