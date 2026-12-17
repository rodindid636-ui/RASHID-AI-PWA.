
const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const chatBox = document.getElementById("chat-box");
const voiceButton = document.getElementById("voice-button");
const recordButton = document.getElementById("record-button");

let lastAssistantReply = "";
let recognition = null;
let isSending = false;
let voiceTranscript = "";
let speakAfterReply = false;

// OKULAGA OBUBAKA MU CHAT
function addMessage(message, sender) {
  const item = document.createElement("div");
  item.className = "message " + sender;
  item.textContent = message;

  if (chatBox) {
    chatBox.appendChild(item);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  return item;
}

// OKUSOMA EKY'OKUDDAMU MU DDOBOOZI
function speakReply(message) {
  if (!("speechSynthesis" in window)) {
    addMessage(
      "iPhone eno tewagira kusoma bubaka mu ddoboozi.",
      "ai-message"
    );
    return;
  }

  const voices = window.speechSynthesis.getVoices();

  const isLuganda =
    /\b(nze|nnyinza|okuyamba|oluganda|gyebale|webale|nkuyambe|ekibuuzo|ekyo|kyange|tukole)\b/i
      .test(message);

  let selectedVoice;

  if (isLuganda) {
    selectedVoice = voices.find(
      voice => voice.lang.toLowerCase().startsWith("lg")
    );

    if (!selectedVoice) {
      addMessage(
        "Eky'okuddamu kiri wano ku screen. iPhone yo terina ddoboozi lya Luganda erisangiddwa.",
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

  const speech = new SpeechSynthesisUtterance(message);

  if (selectedVoice) {
    speech.voice = selectedVoice;
    speech.lang = selectedVoice.lang;
  }

  window.speechSynthesis.speak(speech);
}

// WEEREZA OBUBAKA ERI RASHID AI
async function sendMessage(messageOverride = null, readReply = false) {
  const message = (
    messageOverride !== null
      ? messageOverride
      : input.value
  ).trim();

  if (!message || isSending) return;

  addMessage(message, "user-message");

  if (input) input.value = "";

  isSending = true;

  if (sendButton) sendButton.disabled = true;
  if (recordButton) recordButton.disabled = true;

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
        data.error || "Wabaddewo ekizibu mu kufuna eky'okuddamu."
      );
    }

    if (
      typeof data.reply !== "string" ||
      !data.reply.trim()
    ) {
      throw new Error("Rashid AI tezzizza kyakuddamu.");
    }

    lastAssistantReply = data.reply.trim();
    thinking.textContent = lastAssistantReply;

    if (readReply) {
      speakReply(lastAssistantReply);
    }

  } catch (error) {
    thinking.textContent =
      "Rashid AI Error: " + error.message;

  } finally {
    isSending = false;

    if (sendButton) sendButton.disabled = false;
    if (recordButton) recordButton.disabled = false;

    if (chatBox) {
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  }
}

// BUTTON YA WEEREZA
if (sendButton) {
  sendButton.addEventListener("click", () => {
    sendMessage();
  });
}

// ENTER KU KEYBOARD
if (input) {
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      sendMessage();
    }
  });
}

// OKUWULIRIZA EDDOBOOZI
const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

if (SpeechRecognition && recordButton) {
  recognition = new SpeechRecognition();

  recognition.lang = "lg-UG";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recordButton.addEventListener("click", () => {
    if (isSending) return;

    voiceTranscript = "";
    speakAfterReply = true;

    try {
      recognition.start();

      recordButton.textContent = "Nkuwuliriza...";
      recordButton.disabled = true;

    } catch (error) {
      recordButton.disabled = false;
      recordButton.textContent = "Yogera";

      addMessage(
        "Eddoboozi teritandise. Ddamu ogezeeko.",
        "ai-message"
      );
    }
  });

  recognition.onresult = (event) => {
    voiceTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (event.results[i].isFinal) {
        voiceTranscript += event.results[i][0].transcript;
      }
    }

    voiceTranscript = voiceTranscript.trim();

    if (input && voiceTranscript) {
      input.value = voiceTranscript;
    }
  };

  recognition.onerror = (event) => {
    speakAfterReply = false;

    let message = "Wabaddewo ekizibu mu kuwuliriza.";

    if (event.error === "not-allowed" ||
        event.error === "service-not-allowed") {
      message = "Wa Safari olukusa okukozesa microphone.";
    } else if (event.error === "no-speech") {
      message = "Tewabadde ddoboozi liwuliddwa. Ddamu oyogere.";
    } else if (event.error === "language-not-supported") {
      message = "Safari eno tewagira kuwuliriza Luganda.";
    }

    addMessage(message, "ai-message");
  };

  recognition.onend = () => {
    recordButton.textContent = "Yogera";
    recordButton.disabled = false;

    const spokenMessage = voiceTranscript.trim();

    if (spokenMessage) {
      sendMessage(spokenMessage, speakAfterReply);
    }

    voiceTranscript = "";
    speakAfterReply = false;
  };

} else if (recordButton) {
  recordButton.addEventListener("click", () => {
    addMessage(
      "Safari eno tewagira speech recognition. Osobola okuwandiika obubaka bwo.",
      "ai-message"
    );
  });
}

// BUTTON YA KUSOMA EKY'OKUDDAMU
if (voiceButton) {
  voiceButton.addEventListener("click", () => {
    if (!lastAssistantReply) {
      addMessage(
        "Sooka ofune eky'okuddamu okuva eri Rashid AI.",
        "ai-message"
      );
      return;
    }

    speakReply(lastAssistantReply);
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
