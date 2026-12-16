
const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const chatBox = document.getElementById("chat-box");
const voiceButton = document.getElementById("voice-button");
const recordButton = document.getElementById("record-button");

let lastAssistantReply = "";
let recognition = null;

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
      "Nsobodde okufuna ekizibu mu kuyunga ku Rashid AI. Ddamu ogezeeko.";
  } finally {
    sendButton.disabled = false;
    input.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

// WEEREZA
sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    sendMessage();
  }
});

// KWATA EDDOBOOZI
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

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
        "Microphone ekyakozesebwa oba tesobodde kutandika. Ddamu ogezeeko.",
        "ai-message"
      );
    }
  });

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    input.value = transcript;
    input.focus();
  };

  recognition.onerror = (event) => {
    addMessage(
      "Eddoboozi teriwuliddwa. Kebera microphone permission n'ogera nate.",
      "ai-message"
    );
  };

  recognition.onend = () => {
    recordButton.textContent = "Kwata Eddoboozi";
  };

} else if (recordButton) {
  recordButton.addEventListener("click", () => {
    addMessage(
      "Safari yo eyinza obutawagira speech recognition. Kozesa okuwandiika mu kasanduuko.",
      "ai-message"
    );
  });
}

// YOGERA
if ("speechSynthesis" in window && voiceButton) {
  voiceButton.addEventListener("click", () => {
    if (!lastAssistantReply) {
      addMessage(
        "Sooka osobole okufuna eky'okuddamu okuva eri Rashid AI.",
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
          "Eddoboozi ly'Oluganda terirabika ku kyuma kino. Osobola okusoma eky'okuddamu ku screen.",
          "ai-message"
        );
        return;
      }
    } else {
      selectedVoice = voices.find(
        voice => voice.lang.toLowerCase() === "en-UG"
      ) || voices.find(
        voice => voice.lang.toLowerCase().startsWith("en")
      );
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(
      lastAssistantReply
    );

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
    navigator.serviceWorker.register("./service-worker.js")
      .catch((error) => {
        console.log("Service worker registration failed:", error);
      });
  });
}

// GREETING
addMessage(
  "Assalamu alaykum! Nze Rashid AI. Nnyinza ntya okukuyamba?",
  "ai-message"
);
