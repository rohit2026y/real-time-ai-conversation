# Real-Time AI Conversation App 🤖

An interactive, voice-based AI companion for children built with React, OpenAI APIs, and TailwindCSS.

## Features ✨

- **Voice Interaction**: Talk to the AI using your microphone (Whisper STT).
- **Dynamic Responses**: The AI responds with friendly, context-aware speech (GPT-4o + TTS).
- **Visual Feedback**: Real-time audio visualizer and "Thinking" states.
- **Interactive Tools**: The AI can change the displayed image on command (e.g., "Show me a red car").
- **Safety**: Child-friendly system prompt and error handling.

## Tech Stack 🛠️

- **Frontend**: React (Vite)
- **Styling**: TailwindCSS v4
- **AI**: OpenAI API (Whisper, GPT-4o, TTS)
- **State Management**: React Hooks (`useAudioRecorder`, `useConversation`)

## Getting Started 🚀

### Prerequisites

- Node.js (v18+)
- An OpenAI API Key

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/YOUR_USERNAME/real-time-ai-conversation.git
    cd real-time-ai-conversation
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Running the App

1.  Start the development server:
    ```bash
    npm run dev
    ```

2.  Open your browser at `http://localhost:5173`.

3.  Enter your **OpenAI API Key** when prompted. The key is stored locally in your browser's session storage.

## License 📄

MIT
