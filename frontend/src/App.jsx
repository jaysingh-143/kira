
import { useState } from "react";
import {
  Mic,
  Send,
  Sparkles,
  Bot,
  User,
  Volume2,
  Plus,
  Menu
} from "lucide-react";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState("en-IN");
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm MyVoice AI. Your personal AI assistant. How can I help you today?"
    }
  ]);

  // Microphone speech recognition
  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicError("Speech recognition is not supported. Try Chrome or Edge.");
      return;
    }

    setMicError("");

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;

      setMessage((previous) =>
        previous ? previous + " " + transcript : transcript
      );
    };

    recognition.onerror = (event) => {
      setMicError("Microphone error: " + event.error);
      setListening(false);
    };

    recognition.onend = () => setListening(false);

    try {
      recognition.start();
    } catch (error) {
      setListening(false);
      setMicError("Could not start microphone. Try again.");
    }
  };

  // Send message with conversation history
  const sendMessage = async (event) => {
    event.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    // Convert previous messages into API history
    const history = messages.map((msg) => ({
      role: msg.role,
      content: msg.text
    }));

    setMessages((prev) => [
      ...prev,
      { role: "user", text: userMessage }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: userMessage,
            history: history
          })
        }
      );

      if (!response.ok) {
        throw new Error("Server error");
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply
        }
      ]);

    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Could not connect to backend. Please check your server."
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  // Clear chat
  const newChat = () => {
    setMessages([
      {
        role: "assistant",
        text: "Hello! I'm MyVoice AI. How can I help you today?"
      }
    ]);

    setMessage("");
    setMicError("");
  };

  return (
    <div className="app-container">

      <aside className="sidebar">

        <div className="logo">
          <div className="logo-icon">
            <Sparkles size={22} />
          </div>
          <h2>MyVoice AI</h2>
        </div>

        <button className="new-chat" onClick={newChat}>
          <Plus size={18} />
          New Chat
        </button>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="profile-avatar">J</div>
            <div>
              <h4>My Account</h4>
              <p>Personal Assistant</p>
            </div>
          </div>
        </div>

      </aside>

      <main className="main-content">

        <header className="topbar">

          <button className="mobile-menu">
            <Menu size={22} />
          </button>

          <div>
            <h3>MyVoice AI</h3>
            <p>
              <span className="online-dot"></span>
              Online
            </p>
          </div>

          <div className="topbar-right">
            AI Assistant
          </div>

        </header>

        <section className="chat-area">

          <div className="welcome">
            <div className="welcome-icon">
              <Sparkles size={28} />
            </div>

            <h1>Your personal AI assistant.</h1>

            <p>
              Talk, ask questions, and get things done.
              Your voice-powered assistant starts here.
            </p>
          </div>

          <div className="messages">

            {messages.map((msg, index) => (

              <div
                className={`message-row ${msg.role}`}
                key={index}
              >

                <div className="message-avatar">
                  {msg.role === "assistant"
                    ? <Bot size={19} />
                    : <User size={19} />
                  }
                </div>

                <div className="message-content">

                  <span>
                    {msg.role === "assistant"
                      ? "MyVoice AI"
                      : "You"}
                  </span>

                  <p>{msg.text}</p>

                </div>

                {msg.role === "assistant" && (
                  <button
                    className="speaker-button"
                    title="Voice output coming soon"
                    disabled
                  >
                    <Volume2 size={17} />
                  </button>
                )}

              </div>

            ))}

            {loading && (
              <div className="typing">
                MyVoice AI is thinking...
              </div>
            )}

          </div>

        </section>

        <footer className="input-section">

          <form className="input-box" onSubmit={sendMessage}>

            <select
              className="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en-IN">English</option>
              <option value="hi-IN">Hindi</option>
            </select>

            <input
              type="text"
              placeholder="Message MyVoice AI..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <button
              type="button"
              className={`mic-button ${listening ? "listening" : ""}`}
              onClick={startListening}
              title="Start speaking"
            >
              <Mic size={20} />
            </button>

            <button
              type="submit"
              className="send-button"
              disabled={!message.trim() || loading}
            >
              <Send size={19} />
            </button>

          </form>

          {listening && (
            <p className="mic-status">
              Listening... Speak now.
            </p>
          )}

          {micError && (
            <p className="mic-error">{micError}</p>
          )}

          <p className="footer-note">
            MyVoice AI can make mistakes. Check important information.
          </p>

        </footer>

      </main>

    </div>
  );
}

export default App;
