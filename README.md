# Nova — Browser Virtual Assistant

Nova is a lightweight **virtual assistant chatbot** built with **HTML, CSS, and Vanilla JavaScript**.  
It runs fully in the browser and supports text chat, quick action prompts, voice input (speech recognition), and voice replies (speech synthesis).

---

## Live / Demo

- **GitHub Pages (after deployment):** `https://<your-username>.github.io/<repo-name>/`
- **Local:** open `index.html` in a browser (Chrome/Edge recommended for voice features)

---

## Features

- Chat-style assistant UI (user + bot messages)
- Welcome greeting based on time of day
- Quick action buttons (time, joke, tip, motivation, etc.)
- Rule-based chatbot responses (local JS logic)
- Voice input using Web Speech Recognition API
- Voice replies using Speech Synthesis API
- Voice reply toggle (on/off)
- Clear chat button
- Typing indicator and status pill (Ready / Listening / Thinking / Speaking)
- Responsive design for desktop and mobile
- No backend, no install, no API keys

---

## Tech Stack

- **HTML5** — app structure
- **CSS3** — styling and responsive layout
- **Vanilla JavaScript** — chat logic and voice features
- **Browser Web Speech APIs** (optional, browser-dependent)

---

## Project Structure

```text
virtual-assistant/
├── index.html      # App UI layout
├── styles.css      # App styling
├── script.js       # Chat logic + speech recognition/synthesis
├── README.md       # GitHub deployment/readme
└── DOCUMENTATION.md # Complete project documentation
```

---

## Getting Started (Local)

### Option 1: Open directly
Open `index.html` in your browser.

### Option 2: Run a local static server (recommended)

#### Python
```bash
cd virtual-assistant
python -m http.server 8000
```
Open `http://localhost:8000`

#### VS Code
Use **Live Server** extension and open `index.html`.

> Voice input works best on `localhost` or HTTPS in supported browsers.

---

## How to Use

1. Type a message and press **Enter** (or click send).
2. Click a **Quick action** button (e.g., "What time is it?").
3. Click the **mic** button to speak (if supported).
4. Use the **speaker** button to toggle voice replies.
5. Use the **trash** button to clear the chat.

### Example prompts
- "What can you do?"
- "What time is it?"
- "What's today's date?"
- "Tell me a joke"
- "Give me a productivity tip"
- "Motivate me"

---

## GitHub Deployment (GitHub Pages)

This is a static project and can be deployed on **GitHub Pages**.

### Deploy steps
1. Push the project to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` (or `master`) and `/ (root)`
4. Save.

Published URL:
`https://<your-username>.github.io/<repo-name>/`

### Git commands (example)

```bash
git init
git add .
git commit -m "Initial commit: Nova browser virtual assistant"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

### If this folder is inside a monorepo
Use a dedicated repo for this folder (recommended) or deploy the subfolder via GitHub Actions.

---

## Browser Compatibility Notes

- **Text chat:** works in modern browsers
- **Voice replies (speech synthesis):** supported in most modern browsers
- **Voice input (speech recognition):** best in Chrome/Edge; may be unavailable in some browsers

If speech recognition is unavailable, the app automatically disables the mic button.

---

## Privacy

- No backend server
- No database
- No account/login
- Messages are processed locally in the browser
- Microphone access is requested only when using voice input (browser permission prompt)

---

## Customization

- Change assistant name/UI text in `index.html`
- Change styles/colors/layout in `styles.css`
- Add/edit responses and intents in `script.js`
- Change speech language/settings in `script.js` (`recognition.lang`, rate/pitch/volume)

---

## License

Add a license (e.g., MIT) before publishing if you plan to share/reuse the project publicly.