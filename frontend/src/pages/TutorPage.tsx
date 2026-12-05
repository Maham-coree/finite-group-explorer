import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpenCheck, Lightbulb, MessageCircle, RotateCcw, Send, Sparkles, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { learningModules } from "../content/learningModules";
import { api, TutorHistoryItem, TutorMode, TutorStatus, TutorTopic } from "../services/api";

type ChatMessage = TutorHistoryItem;

const topics: Array<{ value: TutorTopic; label: string; lessonSlug: string }> = [
  { value: "group-fundamentals", label: "Group Fundamentals", lessonSlug: "cayley" },
  { value: "cyclic", label: "Cyclic Groups", lessonSlug: "cyclic" },
  { value: "abelian", label: "Abelian Groups", lessonSlug: "abelian" },
  { value: "permutations", label: "Permutation Groups", lessonSlug: "permutations" },
  { value: "dihedral", label: "Dihedral Groups", lessonSlug: "dihedral" },
];

const modes: Array<{ value: TutorMode; label: string }> = [
  { value: "explain", label: "Explain Concept" },
  { value: "hint", label: "Give Me a Hint" },
  { value: "step-by-step", label: "Step-by-Step Guidance" },
  { value: "check", label: "Check My Understanding" },
  { value: "generate", label: "Generate Practice" },
];

const suggestions: Record<TutorTopic, string[]> = {
  "group-fundamentals": [
    "What are the four group axioms?",
    "How can I read closure from a Cayley table?",
    "How do I verify inverses in a finite group?",
  ],
  cyclic: [
    "How do I find the order of an element in Zₙ?",
    "How do I find all generators of Z₁₂?",
    "Why is every cyclic group abelian?",
  ],
  abelian: [
    "Why are Z₄ and Z₂ × Z₂ not isomorphic?",
    "How do I find the order of (a,b) in a direct product?",
    "How can I classify finite abelian groups?",
  ],
  permutations: [
    "How do I compose permutations right to left?",
    "How do I find a permutation's order?",
    "How can I tell whether a permutation is even?",
  ],
  dihedral: [
    "What is the difference between a rotation and a reflection?",
    "How do I calculate a rotation's order in Dₙ?",
    "Why does a reflection reverse a rotation?",
  ],
};

export default function TutorPage() {
  const [topic, setTopic] = useState<TutorTopic>("group-fundamentals");
  const [mode, setMode] = useState<TutorMode>("explain");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastQuestion, setLastQuestion] = useState("");
  const [aiStatus, setAiStatus] = useState<TutorStatus>({
    enabled: false,
    providerConfigured: false,
    rateLimitActive: false,
    rateLimitMode: "unavailable" as const,
  });
  const transcriptRef = useRef<HTMLDivElement>(null);

  const selectedTopic = topics.find((item) => item.value === topic) ?? topics[0];
  const module = learningModules.find((item) => item.slug === selectedTopic.lessonSlug) ?? learningModules[0];

  useEffect(() => {
    api.tutorStatus()
      .then(setAiStatus)
      .catch(() => setAiStatus({
        enabled: false,
        providerConfigured: false,
        rateLimitActive: false,
        rateLimitMode: "unavailable",
      }));
  }, []);

  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function sendQuestion(text = question) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError("");
    setLastQuestion(trimmed);
    setMessages((current) => [...current, { role: "user", content: trimmed }]);
    setQuestion("");

    try {
      const response = await api.tutorChat(topic, mode, trimmed, messages.slice(-12));
      setMessages((current) => [...current, { role: "tutor", content: response.message }]);
    } catch (err) {
      setMessages((current) => current.slice(0, -1));
      setError(err instanceof Error ? err.message : "The tutor could not answer. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void sendQuestion();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendQuestion();
    }
  }

  function clearConversation() {
    if (!messages.length || window.confirm("Clear this tutor conversation?")) {
      setMessages([]);
      setError("");
      setLastQuestion("");
    }
  }

  function resetFocus() {
    setTopic("group-fundamentals");
    setMode("explain");
  }

  const aiUnavailable = !aiStatus.enabled || !aiStatus.providerConfigured || !aiStatus.rateLimitActive;
  const unavailableMessage = !aiStatus.enabled
    ? "The AI tutor is disabled while the project owner completes approval and setup."
    : !aiStatus.rateLimitActive
      ? "Rate-limiting status is unavailable, so chat is disabled rather than sending an unprotected request."
      : "The Gemini free-tier API key is not configured yet.";

  return (
    <main className="tutor-page content-section">
      <nav className="learning-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span>/</span><Link to="/learn">Learn</Link><span>/</span><span aria-current="page">AI Tutor</span>
      </nav>
      <header className="tutor-heading">
        <div>
          <div className="section-kicker">GROUP THEORY STUDY COMPANION</div>
          <h1>AI Algebra Tutor</h1>
          <p>Ask for explanations, hints, guided solutions, understanding checks, or relevant practice.</p>
        </div>
        <div className="tutor-status-stack">
          <div className={`tutor-status-pill${aiUnavailable ? "" : " configured"}`}>
            <span /> {aiUnavailable ? "Gemini not configured" : "Gemini tutor available"}
          </div>
          {aiStatus.rateLimitMode === "instance" && (
            <p className="tutor-rate-limit-note" role="note">
              Using per-instance in-memory rate limiting; limits are not shared across Vercel instances.
            </p>
          )}
        </div>
      </header>

      <div className="tutor-layout">
        <section className="tutor-chat-card" aria-label="Tutor conversation">
          <div className="tutor-chat-heading">
            <span className="tutor-avatar"><Sparkles size={18} /></span>
            <div>
              <strong>Finite Group Tutor</strong>
              <small>{aiUnavailable ? "AI replies unavailable · reviewed resources remain available" : `${selectedTopic.label} · ${modes.find((item) => item.value === mode)?.label}`}</small>
            </div>
            <button type="button" className="tutor-clear" onClick={clearConversation} disabled={!messages.length}>
              <Trash2 size={13} /> Clear
            </button>
          </div>

          <div className="tutor-transcript" ref={transcriptRef} aria-live="polite">
            {messages.length === 0 ? (
              <div className="tutor-welcome">
                <span className="tutor-welcome-icon"><MessageCircle size={18} /></span>
                <div>
                  <h2>How can I help you study?</h2>
                  <p>Choose a topic and tutoring mode, then ask a question or try a suggested prompt below.</p>
                </div>
              </div>
            ) : (
              messages.map((message, index) => (
                <div className={`tutor-message ${message.role}`} key={`${message.role}-${index}`}>
                  <span>{message.role === "user" ? "You" : "Tutor"}</span>
                  <p>{message.content}</p>
                </div>
              ))
            )}

            {loading && (
              <div className="tutor-message tutor loading-message" aria-label="Tutor is responding">
                <span>Tutor</span><div className="tutor-loading"><i /><i /><i /></div>
              </div>
            )}

            {aiUnavailable && (
              <div className="tutor-setup-notice" role="status">
                <span>AI TUTOR NOT READY</span>
                <h2>{unavailableMessage}</h2>
                <p>You can still use the lesson and practice links. No student question is sent until the tutor is enabled, its Gemini key is configured, and active rate limiting is confirmed.</p>
              </div>
            )}

            {error && (
              <div className="tutor-error" role="alert">
                <p>{error}</p>
                <button type="button" onClick={() => void sendQuestion(lastQuestion)}>Retry</button>
              </div>
            )}

            {messages.length === 0 && (
              <div className="tutor-prompt-list">
                <div className="tutor-section-label"><Lightbulb size={14} /> Suggested questions</div>
                {suggestions[topic].map((text) => (
                  <button type="button" key={text} className="tutor-suggestion" onClick={() => aiUnavailable ? setQuestion(text) : void sendQuestion(text)}>
                    {text}<ArrowRight size={14} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <form className="tutor-input-area" onSubmit={handleSubmit}>
            <label htmlFor="tutor-message">Your question</label>
            <textarea
              id="tutor-message"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={handleKeyDown}
              disabled={aiUnavailable || loading}
              maxLength={2000}
              placeholder={aiUnavailable ? "Chat becomes available after approved backend configuration." : "Ask a group theory question..."}
            />
            <div className="tutor-input-footer">
              <small>{aiUnavailable ? "Reviewed resources remain available." : "Enter sends · Shift+Enter adds a line"}</small>
              <button type="submit" className="primary landing-primary" disabled={aiUnavailable || loading || !question.trim()}>
                <Send size={14} /> Send
              </button>
            </div>
          </form>
        </section>

        <aside className="tutor-study-card" aria-label="Tutor settings and study resources">
          <div className="tutor-resource-header">
            <div className="section-kicker">TUTOR SETTINGS</div>
            <button type="button" className="tutor-reset" onClick={resetFocus}><RotateCcw size={13} /> Reset</button>
          </div>
          <label className="tutor-field">
            Topic
            <select value={topic} onChange={(event) => setTopic(event.target.value as TutorTopic)}>
              {topics.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <label className="tutor-field">
            Tutor mode
            <select value={mode} onChange={(event) => setMode(event.target.value as TutorMode)}>
              {modes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>

          <article className="tutor-resource-preview">
            <div className="tutor-section-label"><BookOpenCheck size={14} /> Reviewed material · {topic === "group-fundamentals" ? "Group Fundamentals" : module.shortTitle}</div>
            <h2>{topic === "group-fundamentals" ? "Group Fundamentals · Cayley Tables" : module.title}</h2>
            <p>{module.introduction}</p>
            <div className="tutor-definition"><strong>Definition</strong><p>{module.definition}</p></div>
          </article>
          <div className="tutor-resource-links">
            <Link to={`/learn/${module.slug}`}>Open full lesson <ArrowRight size={14} /></Link>
            <Link to={`/practice?module=${module.slug}`}>Practice this topic <ArrowRight size={14} /></Link>
          </div>
          <p className="tutor-privacy-note">Gemini's free tier may use prompts to improve Google products. Do not send personal or sensitive information; enable only after required consent. The API key belongs only in backend environment variables.</p>
        </aside>
      </div>

      <section className="tutor-modes" aria-label="Tutor modes">
        <div className="section-kicker">TUTOR MODES</div>
        <div className="tutor-mode-grid">
          {modes.map((item) => (
            <button type="button" className={`tutor-mode-card${mode === item.value ? " active" : ""}`} key={item.value} onClick={() => setMode(item.value)}>
              <span>{item.label}</span>
              <small>{item.value === "hint" ? "Hints arrive progressively" : item.value === "generate" ? "Questions with separate answers" : "Guided learning"}</small>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
