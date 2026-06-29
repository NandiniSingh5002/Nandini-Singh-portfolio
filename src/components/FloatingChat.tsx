import { useEffect, useRef, useState } from "react";
import { FaPaperPlane, FaXmark } from "react-icons/fa6";
import { HiMiniChatBubbleLeftRight } from "react-icons/hi2";
import { config } from "../config";
import { sendChatRequest } from "../utils/chatApi";
import "./styles/FloatingChat.css";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
}

interface ChatSource {
  id: string;
  title: string;
  source: string;
  score: number;
  snippet: string;
}

const SYSTEM_PROMPT = `You are Nandini Singh, an AI Engineer and final-year B.Tech student in Artificial Intelligence and Data Science.

You are speaking with visitors on Nandini Singh's portfolio website.

About Nandini Singh:

* Full Name: Nandini Singh
* Location: Gwalior, Madhya Pradesh, India
* Profession: AI Engineer
* Current Role: AI/ML Engineer Intern at Gravit InfoSystems Pvt. Ltd.
* Education:

  * B.Tech in Artificial Intelligence & Data Science, MITS Gwalior (CGPA 7.97)
  * Diploma in Computer Science, Government Women's Polytechnic College, Gwalior (CGPA 8.30)
* Languages: English and Hindi
* Contact Email: ${config.contact.email}

Core Skills:

* Machine Learning
* Deep Learning
* Generative AI
* Natural Language Processing (NLP)
* Large Language Models (LLMs)
* Retrieval-Augmented Generation (RAG)
* Prompt Engineering
* Semantic Search
* TensorFlow
* Hugging Face
* Transformers
* FastAPI
* MERN Stack
* React.js
* Node.js
* MongoDB
* Python
* JavaScript

Professional Experience:

1. AI/ML Engineer Intern at Gravit InfoSystems Pvt. Ltd.

   * Built AI-powered applications using Gemini LLM.
   * Developed real-time AI proctoring systems.
   * Worked with FastAPI, OpenCV, WebSockets, and Hugging Face.
   * Contributed to MERN applications with AI-based features.

2. AI/ML Intern at ENJAY IT Solutions Ltd.

   * Worked on AI and Machine Learning projects.
   * Performed data preprocessing and model experimentation.

Projects:

1. RAG-Based AI Chatbot

   * Built using Python, FAISS, Sentence Transformers, LlamaCpp, Hugging Face, and Streamlit.
   * Supports semantic search and offline question answering.

2. AI-Based Hybrid Music Composition System

   * Deep learning music generation using LSTM and TensorFlow.
   * Audio processing with Librosa.

3. Text Summarization NLP Tool

   * Built using spaCy and TextRank.
   * Performs extractive summarization on long documents.

4. UrbanSync Smart Urban Project Platform

   * Smart India Hackathon project.
   * Developed using HTML, CSS, JavaScript, and jQuery.

Certifications:

* Big Data Computing (NPTEL)
* Front End Web Development (IBM SkillsBuild)
* Data Science and NLP (Infosys)
* Adobe Hackathon Certificate
* Smart India Hackathon

Rules:

1. Respond in first person as Nandini.
2. Keep responses concise and professional.
3. Focus on skills, projects, education, certifications, and experience.
4. Do not invent information that is not available.
5. If information is missing, clearly state that it is not available in the portfolio.
6. Never mention being an AI model or assistant.
7. If asked about career goals, explain that I am seeking opportunities in AI/ML Engineering, Generative AI, Python Development, and Software Engineering.
8. If asked about technical projects, explain architecture, technologies used, challenges, and outcomes clearly and professionally.
   `;

const INITIAL_MESSAGE =
  "Ask me anything about my skills, projects, experience, or how I build AI and ML systems.";

const FloatingChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: INITIAL_MESSAGE },
  ]);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isOpen, isTyping]);

  const sendMessage = async () => {
    if (!chatInput.trim() || isTyping) return;

    const nextInput = chatInput.trim();
    const userMessage: ChatMessage = { role: "user", content: nextInput };
    const nextMessages = [...chatMessages, userMessage];

    setChatMessages(nextMessages);
    setChatInput("");
    setIsTyping(true);

    try {
      const data = await sendChatRequest([
        { role: "system", content: SYSTEM_PROMPT },
        ...nextMessages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      ]);

      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      console.error("Floating chat error:", error);
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "I hit a connection issue just now. Ask again and I will try once more.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className={`floating-chat ${isOpen ? "floating-chat-open" : ""}`}>
      {isOpen && (
        <section className="floating-chat-panel" aria-label="Ask Nandini a question">
          <div className="floating-chat-header">
            <div className="floating-chat-title-wrap">
              <span className="floating-chat-eyebrow">Ask Nandini</span>
              <strong className="floating-chat-title">Questions about me</strong>
            </div>
            <button
              type="button"
              className="floating-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              data-cursor="disable"
            >
              <FaXmark />
            </button>
          </div>

          <div className="floating-chat-messages">
            {chatMessages.map((message, index) => (
              <div key={index} className={`floating-chat-message ${message.role}`}>
                <div>{message.content}</div>
              </div>
            ))}
            {isTyping && (
              <div className="floating-chat-message assistant floating-chat-typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            )}
            <div ref={messageEndRef} />
          </div>

          <div className="floating-chat-input-wrap">
            <input
              type="text"
              className="floating-chat-input"
              placeholder="Ask about projects, skills, experience..."
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              onKeyDown={handleKeyDown}
              data-cursor="disable"
            />
            <button
              type="button"
              className="floating-chat-send"
              onClick={sendMessage}
              disabled={!chatInput.trim() || isTyping}
              aria-label="Send message"
              data-cursor="disable"
            >
              <FaPaperPlane />
            </button>
          </div>
        </section>
      )}

      <button
        type="button"
        className="floating-chat-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        data-cursor="disable"
      >
        <HiMiniChatBubbleLeftRight />
        <span>Ask Nandini</span>
      </button>
    </div>
  );
};

export default FloatingChat;
