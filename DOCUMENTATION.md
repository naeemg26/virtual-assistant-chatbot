# Nova Browser Virtual Assistant — Complete Documentation

## 1. Project Overview

**Project Name:** Nova (Virtual Assistant)  
**Type:** Browser-based chatbot / virtual assistant (static frontend app)  
**Purpose:** Provide a simple interactive assistant experience in the browser with both text and voice interaction.

Nova is a rule-based assistant (not an LLM) that responds to common prompts such as greetings, time/date questions, jokes, productivity tips, and motivational messages.

---

## 2. Project Objectives

- Demonstrate a clean chat UI/UX for an assistant app
- Support quick interactions through predefined prompts
- Provide voice input and spoken responses using browser APIs
- Work without backend setup or external dependencies
- Be easy to deploy on GitHub Pages

---

## 3. Technology Stack

- **HTML5** — structure and UI components
- **CSS3** — styling, layout, responsiveness
- **Vanilla JavaScript** — chat logic, DOM updates, voice features
- **Web APIs (Browser-provided):**
  - Speech Recognition (`SpeechRecognition` / `webkitSpeechRecognition`) for voice input
  - Speech Synthesis (`speechSynthesis`) for voice replies

No frameworks, no npm packages, no server required.

---

## 4. Project Structure

```text
virtual-assistant/
├── index.html        # App markup (sidebar, chat area, composer)
├── styles.css        # UI theme and responsive styling
├── script.js         # Assistant logic and voice functionality
├── README.md         # GitHub deployment-focused readme
└── DOCUMENTATION.md  # Full project documentation
```

---

## 5. User Interface Documentation

## 5.1 Sidebar
- Assistant brand/avatar (Nova)
- "New chat" button (clears chat)
- Quick action buttons:
  - "What can you do?"
  - "What time is it?"
  - "Tell me a joke"
  - "Productivity tip"
  - "Motivate me"
- "Voice replies" toggle
- Mic support note

## 5.2 Main Chat Panel
- Header with assistant identity and status pill
- Chat messages container
- User and bot message bubbles
- Timestamps and avatars
- Typing indicator bubble (while generating reply)

## 5.3 Composer (Input Area)
- Text input field
- Voice (mic) button
- Send button
- Footer note about checking important information

---

## 6. Functional Behavior

## 6.1 Chat Flow
1. User enters text or clicks a quick action
2. Message is appended to chat UI
3. Typing indicator is shown
4. Assistant computes a rule-based response
5. Bot response is appended after a short delay
6. Optional voice reply is spoken (if enabled)

## 6.2 Welcome Message
- On load, Nova shows a time-based greeting (morning/afternoon/evening)
- Introduces capabilities and invites a prompt

## 6.3 Quick Actions
- Buttons use `data-prompt` attributes
- Clicking a button sends the prompt through the same chat pipeline

## 6.4 Clear Chat
- Clears message history in UI
- Stops any ongoing speech/listening
- Re-adds welcome message

## 6.5 Status Indicator
The status pill/text updates for:
- Ready
- Listening...
- Thinking...
- Speaking...

---

## 7. Assistant Logic (Rule-Based)

Implemented in `script.js` using keyword/pattern matching (`normalize()` + condition checks).

### Supported intent categories
- **Greetings / small talk** (hello, hi, how are you)
- **Assistant identity** (who are you / your name)
- **Capabilities/help** (what can you do / help)
- **Time** (current time)
- **Date/day** (today's date/day)
- **Jokes** (random from predefined list)
- **Motivation** (random quote/message)
- **Productivity tips** (random tip)
- **Thanks / goodbye**
- **Voice feature questions**
- **Fallback response** for unknown input

### Response style
- Friendly, short, and conversational
- Uses random selection for variety in jokes/tips/quotes

> Note: This project does not use AI/LLM APIs. All replies are local predefined logic.

---

## 8. Voice Features

## 8.1 Speech Recognition (Voice Input)
- Uses `window.SpeechRecognition` or `window.webkitSpeechRecognition`
- Language configured as `en-US`
- Interim/final transcript handling updates the input field
- Mic button toggles start/stop listening
- UI state changes while listening (`is-listening`)

### Error handling
Handles common cases such as:
- no speech
- audio capture issues
- permission denied / not allowed
- unsupported browser

If unsupported, mic is disabled and marked unavailable.

## 8.2 Speech Synthesis (Voice Replies)
- Uses `window.speechSynthesis`
- Speaks bot replies when voice toggle is enabled
- Cancels previous speech before speaking a new response
- Selects a preferred English/local voice when available
- Tuned with rate/pitch/volume settings

## 8.3 Voice Toggle
- ON/OFF button controls `voiceRepliesEnabled`
- Updates button UI and accessibility label
- Cancels speech immediately when turned off

---

## 9. Accessibility & UX Notes

Implemented:
- `aria-label`s on icon buttons
- `aria-live="polite"` for chat messages and status updates
- Keyboard-friendly form submit (Enter to send)
- Visual status indicators for listening/thinking
- Responsive layout

Recommended improvements:
- Add explicit focus-visible styles for all controls
- Add keyboard shortcut for mic toggle
- Add message history persistence (localStorage) with privacy note
- Add "skip to chat input" shortcut for screen reader users

---

## 10. Setup and Run

## 10.1 Prerequisites
- Modern web browser (Chrome/Edge recommended)
- No Node/Python required for basic usage (optional for local server)

## 10.2 Run Locally
### Simple
- Open `index.html`

### Recommended (local server)
```bash
cd virtual-assistant
python -m http.server 8000
```
Open `http://localhost:8000`

---

## 11. Deployment (GitHub Pages)

Because this is a static site, GitHub Pages is a good deployment option.

### Steps
1. Push project to GitHub
2. Go to **Settings > Pages**
3. Source: **Deploy from a branch**
4. Branch: `main` / folder `/ (root)`
5. Save

Result:
`https://<username>.github.io/<repo-name>/`

### Monorepo note
If stored inside a larger repository, deploy via a workflow targeting this subfolder or move it to its own repo.

---

## 12. Customization Guide

## 12.1 Change branding
- Edit assistant name, labels, and text in `index.html`

## 12.2 Change styling
- Modify colors, spacing, layout, and responsiveness in `styles.css`

## 12.3 Change assistant responses
- Update `getResponse()` logic in `script.js`
- Add new keyword conditions/intents
- Edit jokes/tips/quotes arrays

## 12.4 Change voice settings
In `script.js`:
- recognition language (`recognition.lang`)
- speech rate/pitch/volume
- preferred voice selection logic

## 12.5 Add more quick actions
- Add a button in `index.html` with `data-prompt="..."`
- Existing click handler will send it automatically

---

## 13. Testing Checklist

- [ ] Page loads and welcome message appears
- [ ] User can send messages by button and Enter key
- [ ] Quick action buttons send prompts
- [ ] Bot replies appear with typing indicator
- [ ] Time/date/joke/tip/motivation prompts work
- [ ] Voice toggle turns voice replies on/off
- [ ] Mic works in supported browser (permission granted)
- [ ] Unsupported mic state is handled gracefully
- [ ] Clear chat resets conversation
- [ ] Layout works on mobile and desktop

---

## 14. Known Limitations

- No real AI/NLP model integration (rule-based only)
- No conversation memory beyond current page session
- No backend storage or analytics
- Speech recognition support varies by browser/device
- Voice quality depends on available system voices

---

## 15. Future Enhancements

- Integrate real AI API (OpenAI/Gemini/etc.) with backend proxy
- Save chat history in localStorage
- Add conversation export (TXT/JSON)
- Add multilingual support
- Add settings panel (voice speed, theme, font size)
- Add PWA support for installable/offline experience
- Add unit/UI tests

---

## 16. Maintenance Notes

- Keep `index.html`, `styles.css`, and `script.js` in sync when renaming UI elements/IDs
- Test voice features after browser updates
- Validate accessibility and responsiveness after UI changes
- If deploying under a subpath, confirm relative asset paths remain correct (current setup uses relative paths)