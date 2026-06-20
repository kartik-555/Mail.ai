# Mail.ai - AI-Powered Mail Web Application

Mail.ai is an intelligent, modern email client designed to let you control your inbox using natural language. Built with Next.js, FastAPI, and Groq's Llama-3.1, the AI Assistant isn't just a chatbot—it actively interacts with the user interface on your behalf: composing drafts, navigating views, filtering your inbox, and opening emails dynamically.

## 🚀 Key Features

* **Real Gmail Integration:** Syncs with your actual Google inbox using Auth.js (NextAuth) for OAuth2 authentication.
* **AI UI Agent:** Tell the assistant to "show me unread newsletters", "draft a quick hello to John", or "go to sent folder", and watch the interface react in real-time.
* **Smart Context Awareness:** The assistant automatically gathers context based on what you are doing—whether you're looking at your inbox, viewing a specific email, or editing a draft.
* **Premium Glassmorphic Design:** A custom-crafted dark mode theme using HSL color variables, fluid transitions, and glassmorphic micro-animations. No generic styles or CSS utility frameworks like Tailwind.
* **Real-time Short Polling:** Auto-syncs your folders every 10 seconds so you never miss a new message.
* **Clear Chat & Clean UI:** Easily clear your conversation history using the trash icon in the assistant header to start fresh.

---

## 🛠️ Tech Stack

* **Frontend:** Next.js 16 (App Router) & React 19
* **Backend:** FastAPI (Python) for robust AI orchestration
* **AI Models:** Groq API running `llama-3.1-8b-instant` (optimized for tool calling & low latency)
* **Auth & Security:** Auth.js (NextAuth) Google Provider
* **State Management:** Zustand
* **Styling:** Vanilla CSS Modules

---

## ⚙️ Quick Start

### 1. Prerequisites
* **Google Cloud Console:** Create a project, enable the **Gmail API**, and set up an OAuth Consent screen (External / Testing mode). Add your test user email.
* **OAuth Credentials:** Create a Web Application Client ID with:
  * **Authorized JavaScript origins:** `http://localhost:3000`
  * **Authorized redirect URIs:** `http://localhost:3000/api/auth/callback/google`
* **Groq API Key:** Get a key from the [Groq Console](https://console.groq.com/).

### 2. Environment Setup
Create a `.env.local` file in the root directory:

```env
# NextAuth Session Encryption
AUTH_SECRET="use-a-random-secure-string"

# Google OAuth Keys
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"

# Groq API Key
GROQ_API_KEY="gsk_your_groq_key"
```

### 3. Install & Start
We use `concurrently` to launch the Python FastAPI backend and Next.js frontend together with one single command.

Make sure you've created your virtual environment in `backend/` and installed Python requirements:
```bash
# Set up backend (once)
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cd ..

# Install frontend dependencies and launch the whole app
npm install
npm run dev
```

Visit `http://localhost:3000` to log in and start using **Mail.ai**!

---

## 🧠 Architecture & Design Decisons

* **Client-Side Agent Actions:** The AI backend determines *what* to do and sends structural tool execution commands back to the frontend. The frontend React client carries out the actual UI manipulation (updating state, changing views, filling forms) through Zustand.
* **Decoupled AI Engine:** By separating prompt engineering and Groq orchestration into a FastAPI server, we keep the AI logic clean and separate from Next.js server actions.
* **Graceful Fallbacks:** The FastAPI engine maps common hallucinated Llama commands (like `sendEmail`, `replyEmail`, etc.) back to our robust UI tools (`fillComposeForm`) to guarantee that Groq never causes schema validation errors.

---

## 🔮 Roadmap Improvements
* **Threading:** Grouping email exchanges by `threadId` to render complete message conversations.
* **Generative UI:** Let the assistant generate and render interactive cards directly in the chat panel.
* **Optimistic UI Updates:** Instantly reflect sent/drafted emails in the sidebar before API confirmation.
