/**
 * Nova Virtual Assistant
 * A small, self-contained browser assistant with rule-based replies,
 * optional speech recognition (voice input) and speech synthesis (voice replies).
 */

(() => {
  'use strict';

  // --------------------------------------------------
  // DOM
  // --------------------------------------------------
  const chatMessages = document.getElementById('chatMessages');
  const composerForm = document.getElementById('composerForm');
  const userInput = document.getElementById('userInput');
  const sendBtn = document.getElementById('sendBtn');
  const micBtn = document.getElementById('micBtn');
  const clearChatBtn = document.getElementById('clearChat');
  const voiceToggleBtn = document.getElementById('voiceToggle');
  const statusPill = document.getElementById('statusPill');
  const statusText = document.getElementById('statusText');
  const assistantSub = document.getElementById('assistantSub');
  const suggestionsWrap = document.getElementById('suggestions');

  // --------------------------------------------------
  // State
  // --------------------------------------------------
  let voiceRepliesEnabled = true;
  let isListening = false;
  let recognition = null;
  let recognitionSupported = false;

  // --------------------------------------------------
  // Utilities
  // --------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTime(date) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  function scrollToBottom(smooth) {
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = smooth && !reduceMotion ? 'smooth' : 'auto';
    // Use requestAnimationFrame to ensure layout is updated.
    requestAnimationFrame(() => {
      chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior });
    });
  }

  function setStatus(text, mode) {
    statusText.textContent = text;
    statusPill.classList.toggle('is-listening', mode === 'listening');
    statusPill.classList.toggle('is-thinking', mode === 'thinking');
    assistantSub.textContent =
      mode === 'listening' ? 'Listening...' :
      mode === 'thinking' ? 'Typing...' :
      'Your personal virtual assistant';
  }

  function setVoiceToggleUI() {
    voiceToggleBtn.setAttribute('aria-pressed', String(voiceRepliesEnabled));
    voiceToggleBtn.setAttribute(
      'aria-label',
      voiceRepliesEnabled ? 'Voice replies on' : 'Voice replies off'
    );
    voiceToggleBtn.title = voiceRepliesEnabled ? 'Voice replies: on' : 'Voice replies: off';
    voiceToggleBtn.classList.toggle('is-off', !voiceRepliesEnabled);
  }

  // --------------------------------------------------
  // Messages
  // --------------------------------------------------
  function createMessageElement(role, text, time) {
    const row = document.createElement('div');
    row.className = `message-row message-row-${role}`;

    const isUser = role === 'user';
    const avatarLabel = isUser ? 'You' : 'N';
    const name = isUser ? 'You' : 'Nova';
    const safeText = escapeHtml(text).replace(/\n/g, '<br>');

    row.innerHTML = `
      <div class="message-avatar ${isUser ? 'message-avatar-user' : 'message-avatar-bot'}" aria-hidden="true">
        <span>${avatarLabel}</span>
      </div>
      <div class="message-content">
        <div class="message-meta">
          <span class="message-name">${name}</span>
          <span class="message-time">${escapeHtml(formatTime(time))}</span>
        </div>
        <div class="message-bubble ${isUser ? 'bubble-user' : 'bubble-bot'}">
          <p>${safeText}</p>
        </div>
      </div>
    `;

    return row;
  }

  function appendMessage(role, text) {
    const el = createMessageElement(role, text, new Date());
    chatMessages.appendChild(el);
    scrollToBottom(true);
    return el;
  }

  function showTypingIndicator() {
    const row = document.createElement('div');
    row.className = 'message-row message-row-bot';
    row.id = 'typingIndicator';
    row.innerHTML = `
      <div class="message-avatar message-avatar-bot" aria-hidden="true">
        <span>N</span>
      </div>
      <div class="message-content">
        <div class="message-meta">
          <span class="message-name">Nova</span>
          <span class="message-time">now</span>
        </div>
        <div class="message-bubble bubble-bot typing-bubble" aria-label="Nova is typing">
          <span class="typing-dots">
            <span></span><span></span><span></span>
          </span>
        </div>
      </div>
    `;
    chatMessages.appendChild(row);
    scrollToBottom(true);
  }

  function hideTypingIndicator() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
  }

  // --------------------------------------------------
  // Speech synthesis (voice replies)
  // --------------------------------------------------
  function speak(text) {
    if (!voiceRepliesEnabled) return;
    if (!('speechSynthesis' in window)) return;

    // Cancel any ongoing speech before speaking a new response.
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    // Pick a pleasant English voice when available.
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find(v => /en(-|_)?US/i.test(v.lang) && /female|samantha|zira|google us english/i.test(v.name)) ||
      voices.find(v => /en(-|_)?US/i.test(v.lang)) ||
      voices.find(v => /^en/i.test(v.lang)) ||
      null;
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => {
      // Don't override listening/thinking states; only show speaking when idle.
      if (!isListening && !statusPill.classList.contains('is-thinking')) {
        setStatus('Speaking...', 'idle');
      }
    };
    utterance.onend = () => {
      if (!isListening && !statusPill.classList.contains('is-thinking')) {
        setStatus('Ready to help', 'idle');
      }
    };
    utterance.onerror = () => {
      if (!isListening && !statusPill.classList.contains('is-thinking')) {
        setStatus('Ready to help', 'idle');
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  // Some browsers load voices asynchronously.
  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  }

  // --------------------------------------------------
  // Speech recognition (voice input)
  // --------------------------------------------------
  function setupSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      recognitionSupported = false;
      micBtn.disabled = true;
      micBtn.classList.add('is-unavailable');
      micBtn.title = 'Voice input is not supported in this browser';
      micBtn.setAttribute('aria-label', 'Voice input not supported');
      return;
    }

    recognitionSupported = true;
    recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      micBtn.classList.add('is-listening');
      micBtn.setAttribute('aria-pressed', 'true');
      micBtn.setAttribute('aria-label', 'Stop listening');
      micBtn.title = 'Listening... click to stop';
      setStatus('Listening...', 'listening');
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      userInput.value = transcript.trim();
      // Auto-send on final result.
      const last = event.results[event.results.length - 1];
      if (last && last.isFinal) {
        const finalText = userInput.value.trim();
        if (finalText) {
          // Small delay so the user sees the captured text.
          setTimeout(() => {
            handleSend(finalText);
          }, 250);
        }
      }
    };

    recognition.onerror = (event) => {
      // 'no-speech' and 'aborted' are common/non-fatal.
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        appendMessage('bot', "I couldn't access the microphone. Please allow microphone permission in your browser and try again.");
      } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
        appendMessage('bot', "Sorry, I couldn't hear that clearly. Please try again.");
      }
    };

    recognition.onend = () => {
      isListening = false;
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-pressed', 'false');
      micBtn.setAttribute('aria-label', 'Start voice input');
      micBtn.title = 'Voice input';
      // Only reset status if we're not in the middle of thinking.
      if (!statusPill.classList.contains('is-thinking')) {
        setStatus('Ready to help', 'idle');
      }
    };
  }

  function toggleListening() {
    if (!recognitionSupported || !recognition) return;
    if (isListening) {
      recognition.stop();
      return;
    }
    // Stop any ongoing speech when the user starts talking.
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    try {
      recognition.start();
    } catch (err) {
      // Can throw if already started in some browsers.
      try {
        recognition.stop();
      } catch (_) {
        /* ignore */
      }
    }
  }
  // --------------------------------------------------
  // "Brain" - simple rule-based replies
  // --------------------------------------------------
  const jokes = [
    "Why did the computer catch a cold? It left its Windows open.",
    "Why do programmers prefer dark mode? Because light attracts bugs.",
    "I told my computer I needed a break, and it said: \"No problem — I'll go to sleep.\"",
    "Why was the math book sad? It had too many problems.",
    "What do you call a computer that sings? A-Dell."
  ];

  const quotes = [
    "Small progress is still progress. Keep going.",
    "You don't have to do it all at once. Just take the next step.",
    "Focus on what you can control, and let the rest unfold.",
    "Done is better than perfect.",
    "A little effort each day adds up to big results."
  ];

  const tips = [
    "Try the 2-minute rule: if a task takes less than two minutes, do it now.",
    "Break big tasks into smaller steps so they feel easier to start.",
    "Set a 25-minute focus timer, then take a 5-minute break (the Pomodoro technique).",
    "Write down your top three priorities for the day before you begin.",
    "Keep your workspace tidy — a clear space can help you think more clearly."
  ];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function normalize(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getResponse(input) {
    const raw = input.trim();
    const text = normalize(raw);

    if (!text) {
      return "I didn't quite catch that. Could you type a message for me?";
    }

    // Greetings
    if (/\b(hello|hi|hey|hiya|howdy|yo|good morning|good afternoon|good evening)\b/.test(text)) {
      return `${getGreeting()}! I'm Nova, your virtual assistant. How can I help you today?`;
    }

    // How are you
    if (/\b(how are you|how r u|hows it going|how is it going|how are you doing)\b/.test(text)) {
      return "I'm doing great, thanks for asking! I'm here and ready to help. What's on your mind?";
    }

    // Identity / name
    if (/\b(who are you|what are you|your name|what is your name|whats your name)\b/.test(text)) {
      return "I'm Nova, a friendly virtual assistant that lives right here in your browser. I can chat, tell the time, share a joke, and more.";
    }

    // Capabilities / help
    if (/\b(what can you do|help|capabilities|what do you do|how can you help|features)\b/.test(text)) {
      return (
        "Here's what I can help with:\n" +
        "• Tell you the current time and date\n" +
        "• Share a joke, a quote, or a productivity tip\n" +
        "• Answer simple questions and have a friendly chat\n" +
        "• Listen to your voice (click the microphone button)\n\n" +
        "Try asking: \"What time is it?\" or \"Tell me a joke\"."
      );
    }

    // Time
    if (/\b(what time|current time|time is it|tell me the time)\b/.test(text)) {
      const now = new Date();
      const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });
      return `The current time is ${time}.`;
    }

    // Date / day
    if (/\b(what day|what date|today s date|todays date|what is today|date today|day is it)\b/.test(text)) {
      const now = new Date();
      const date = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      return `Today is ${date}.`;
    }

    // Joke
    if (/\b(joke|make me laugh|something funny|funny)\b/.test(text)) {
      return pick(jokes);
    }

    // Motivation / quote
    if (/\b(motivat|inspire|quote|encourag)\b/.test(text)) {
      return pick(quotes);
    }

    // Productivity tip
    if (/\b(productivity|tip|advice|focus|productive)\b/.test(text)) {
      return pick(tips);
    }

    // Weather (no API, be honest)
    if (/\b(weather|forecast|temperature|rain|sunny)\b/.test(text)) {
      return "I don't have live weather data right now, but you can check a reliable source like weather.com or your device's weather app for the latest forecast.";
    }

    // Thanks
    if (/\b(thank you|thanks|thx|ty|appreciate it)\b/.test(text)) {
      return "You're very welcome! If there's anything else you need, just ask.";
    }

    // Goodbye
    if (/\b(bye|goodbye|see you|see ya|good night|goodnight|cya)\b/.test(text)) {
      return "Goodbye! It was nice chatting with you. Come back anytime.";
    }

    // Who made you
    if (/\b(who made you|who created you|who built you)\b/.test(text)) {
      return "I was built as a simple virtual assistant demo using HTML, CSS, and JavaScript. You can customize me to make me your own!";
    }

    // Nice compliment
    if (/\b(you are great|youre great|you are awesome|youre awesome|good job|nice work|love you)\b/.test(text)) {
      return "That's very kind of you — thank you! I'm happy to help.";
    }

    // Simple math: "what is 2 + 2" / "calculate 10 * 5"
    const mathMatch = raw.match(/(?:what is|what's|calculate|compute|solve)?\s*(-?\d+(?:\.\d+)?)\s*([\+\-\*x\/])\s*(-?\d+(?:\.\d+)?)/i);
    if (mathMatch) {
      const a = parseFloat(mathMatch[1]);
      const op = mathMatch[2].toLowerCase();
      const b = parseFloat(mathMatch[3]);
      let result;
      if (op === '+') result = a + b;
      else if (op === '-') result = a - b;
      else if (op === '*' || op === 'x') result = a * b;
      else if (op === '/') result = b === 0 ? null : a / b;

      if (result === null) return "I can't divide by zero — but nice try!";
      if (typeof result === 'number' && Number.isFinite(result)) {
        const pretty = Number.isInteger(result) ? result : parseFloat(result.toFixed(6));
        return `The answer is ${pretty}.`;
      }
    }

    // Name introduction: "my name is ..."
    const nameMatch = raw.match(/\bmy name is\s+([a-zA-Z][a-zA-Z\s'-]{0,30})/i);
    if (nameMatch) {
      const name = nameMatch[1].trim().split(/\s+/)[0];
      const safeName = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
      return `Nice to meet you, ${safeName}! How can I help you today?`;
    }

    // Fallback
    const fallbacks = [
      "That's a good question. I'm a simple assistant, so I may not know everything — but I can help with the time, date, jokes, tips, and friendly conversation.",
      "I'm not sure about that one yet. Try asking me for the time, a joke, a productivity tip, or a bit of motivation.",
      "I don't have an answer for that right now. I'm best at simple tasks like telling the time, sharing tips, or just chatting. Want to try one of those?"
    ];
    return pick(fallbacks);
  }

  // --------------------------------------------------
  // Send / reply flow
  // --------------------------------------------------
  function handleSend(text) {
    const message = (typeof text === 'string' ? text : userInput.value).trim();
    if (!message) return;

    // Stop listening if active.
    if (isListening && recognition) {
      try { recognition.stop(); } catch (_) { /* ignore */ }
    }

    appendMessage('user', message);
    userInput.value = '';
    userInput.focus();

    // Simulate a short "thinking" delay for a natural feel.
    setStatus('Thinking...', 'thinking');
    sendBtn.disabled = true;
    showTypingIndicator();

    const delay = 450 + Math.min(message.length * 8, 600);
    setTimeout(() => {
      hideTypingIndicator();
      const reply = getResponse(message);
      appendMessage('bot', reply);
      setStatus('Ready to help', 'idle');
      sendBtn.disabled = false;
      speak(reply);
    }, delay);
  }

  // --------------------------------------------------
  // Event wiring
  // --------------------------------------------------
  composerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSend();
  });

  micBtn.addEventListener('click', toggleListening);

  clearChatBtn.addEventListener('click', () => {
    // Stop any speech/listening.
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (isListening && recognition) {
      try { recognition.stop(); } catch (_) { /* ignore */ }
    }

    chatMessages.innerHTML = '';
    setStatus('Ready to help', 'idle');
    addWelcomeMessage();
    userInput.focus();
  });

  voiceToggleBtn.addEventListener('click', () => {
    voiceRepliesEnabled = !voiceRepliesEnabled;
    setVoiceToggleUI();
    if (!voiceRepliesEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    // Small confirmation in status.
    setStatus(voiceRepliesEnabled ? 'Voice replies on' : 'Voice replies off', 'idle');
    setTimeout(() => {
      if (!isListening && !statusPill.classList.contains('is-thinking')) {
        setStatus('Ready to help', 'idle');
      }
    }, 1500);
  });

  suggestionsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-prompt]');
    if (!btn) return;
    const prompt = btn.getAttribute('data-prompt') || '';
    if (prompt) {
      userInput.value = prompt;
      handleSend(prompt);
    }
  });

  // Allow Enter to send (default form submit). Shift+Enter is not needed since it's a single-line input.

  // --------------------------------------------------
  // Welcome message
  // --------------------------------------------------
  function addWelcomeMessage() {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const welcome =
      `${greeting}! I'm Nova, your virtual assistant. ` +
      "I can help with the time, date, quick tips, and a bit of friendly conversation. " +
      "What can I do for you?";
    appendMessage('bot', welcome);
  }

  // --------------------------------------------------
  // Init
  // --------------------------------------------------
  function init() {
    setVoiceToggleUI();
    setupSpeechRecognition();
    addWelcomeMessage();
    setStatus('Ready to help', 'idle');
    userInput.focus();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
