import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import './PortfolioAssistant.css';

const initialMessage = {
  role: 'assistant',
  content: 'Hey! I’m Pandy, Chad’s sidekick. Ask me about his projects, his tech stack, what he’s studying, or the hackathons and competitions he’s been part of. Where should we start?',
  suggestions: [],
};

// Shown until the visitor sends a first question (audit F33).
const starterQuestions = [
  'What has Chad built?',
  'What’s his tech stack?',
  'Where does Chad study?',
  'What roles is he looking for?',
  'How can I contact Chad?',
];

const STORAGE_KEY = 'portfolio-assistant:conversation:v1';
const MAX_STORED_MESSAGES = 30;
const markdownElements = ['p', 'strong', 'em', 'ul', 'ol', 'li', 'a', 'code', 'br'];

function loadConversation() {
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    if (Array.isArray(stored) && stored.length > 0 && stored.every((message) => typeof message?.content === 'string')) return stored;
  } catch {
    // Storage can be blocked or hold an old shape; start fresh.
  }
  return [initialMessage];
}

function saveConversation(messages) {
  try {
    if (messages.length <= 1) window.sessionStorage.removeItem(STORAGE_KEY);
    else window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED_MESSAGES)));
  } catch {
    // A full or blocked storage only means the chat will not survive a refresh.
  }
}

function MarkdownMessage({ content }) {
  return (
    <div className="chat-markdown">
      <ReactMarkdown
        allowedElements={markdownElements}
        unwrapDisallowed
        components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function readSseChunk(buffer, onEvent) {
  const events = buffer.split(/\r?\n\r?\n/);
  const remainder = events.pop() ?? '';

  events.forEach((event) => {
    const eventName = event.match(/^event:\s*(.+)$/m)?.[1] ?? 'message';
    const data = event.match(/^data:\s*(.+)$/m)?.[1];
    if (!data) return;
    try {
      onEvent(eventName, JSON.parse(data));
    } catch {
      // Ignore malformed partial events and keep the conversation usable.
    }
  });

  return remainder;
}

export default function PortfolioAssistant({
  currentPage,
  currentProject,
  isOpen,
  onNavigateProject,
  onToggle,
  mascotSrc,
}) {
  const [messages, setMessages] = useState(loadConversation);
  const [draft, setDraft] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState('');
  const transcriptRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!isStreaming) saveConversation(messages.filter((message) => !message.isPending));
  }, [messages, isStreaming]);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOnEscape = (event) => {
      // A modal dialog handles its own Escape while it is open.
      if (event.key !== 'Escape' || document.documentElement.classList.contains('has-open-modal')) return;
      onToggle();
      launcherRef.current?.focus();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen, onToggle]);

  useEffect(() => {
    const transcript = transcriptRef.current;
    if (transcript) transcript.scrollTop = transcript.scrollHeight;
  }, [messages, isStreaming]);

  async function sendMessage(question = draft) {
    const content = question.trim();
    if (!content || isStreaming) return;

    const nextHistory = [...messages, { role: 'user', content }];
    const history = nextHistory
      .filter((message) => message.role === 'user' || message.role === 'assistant')
      .slice(-10)
      .map(({ role, content: messageContent }) => ({ role, content: messageContent }));

    setDraft('');
    setError('');
    setMessages([...nextHistory, { role: 'assistant', content: '', suggestions: [], isPending: true }]);
    setIsStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch(import.meta.env.VITE_CHAT_API_URL ?? '/api/chat', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          history,
          currentPage,
          currentProject,
        }),
      });

      if (!response.ok || !response.body) {
        if (response.status === 429) {
          const retryAfter = Number(response.headers.get('Retry-After'));
          const waitTime = Number.isFinite(retryAfter) && retryAfter > 0
            ? `${Math.ceil(retryAfter / 60)} minute${retryAfter > 60 ? 's' : ''}`
            : 'a few minutes';
          throw new Error(`You’ve sent a lot of questions. Please try again in ${waitTime}.`);
        }
        throw new Error('The assistant is unavailable right now. Please try again shortly.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let receivedAnswer = false;
      const updateLastAssistant = (updater) => {
        setMessages((currentMessages) => currentMessages.map((message, index) => (
          index === currentMessages.length - 1 ? updater(message) : message
        )));
      };

      const processEvent = (eventName, payload) => {
        if (eventName === 'delta') {
          receivedAnswer = true;
          updateLastAssistant((message) => ({ ...message, content: message.content + (payload.text ?? ''), isPending: false }));
        }
        if (eventName === 'sources') {
          updateLastAssistant((message) => ({ ...message, sources: payload.sources ?? [] }));
        }
        if (eventName === 'recommendations') {
          updateLastAssistant((message) => ({ ...message, suggestions: payload.projects ?? [] }));
        }
        if (eventName === 'guardrail') {
          receivedAnswer = true;
          // Also replaces a partly streamed answer that the server stopped.
          updateLastAssistant((message) => ({ ...message, content: payload.message ?? '', sources: [], suggestions: [], isPending: false }));
        }
        if (eventName === 'error') throw new Error(payload.message ?? 'Something interrupted that response.');
      };

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
        buffer = readSseChunk(buffer, processEvent);
        if (done) break;
      }

      if (!receivedAnswer) throw new Error('The assistant could not complete that response. Please try again.');
    } catch (requestError) {
      if (requestError.name === 'AbortError') {
        // Keep whatever arrived before the visitor pressed Stop.
        setMessages((currentMessages) => {
          const last = currentMessages.at(-1);
          if (!last?.content) return currentMessages.slice(0, -1);
          return [...currentMessages.slice(0, -1), { ...last, isPending: false, stopped: true }];
        });
      } else {
        setMessages((currentMessages) => currentMessages.slice(0, -1));
        setError(requestError.message);
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  }

  function stopResponse() {
    abortRef.current?.abort();
  }

  function startNewChat() {
    abortRef.current?.abort();
    setMessages([initialMessage]);
    setError('');
    setDraft('');
    inputRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    sendMessage();
  }

  return (
    <aside className="chat-assistant" aria-label="Portfolio assistant">
      {isOpen && (
        <section id="chat-panel" className="chat-panel glass-panel" aria-labelledby="chat-title">
          <div className="chat-panel-heading">
            <div>
              <p className="eyebrow">Portfolio assistant</p>
              <h2 id="chat-title">Talk to Chad&apos;s portfolio.</h2>
            </div>
            <div className="chat-heading-actions">
              {messages.length > 1 && (
                <button className="chat-new-button" type="button" onClick={startNewChat}>New chat</button>
              )}
              <button className="chat-close-button" type="button" onClick={() => { onToggle(); launcherRef.current?.focus(); }} aria-label="Close portfolio assistant">×</button>
            </div>
          </div>

          <div className="chat-transcript" ref={transcriptRef} aria-live="polite" aria-label="Conversation">
            {messages.map((message, index) => (
              <div className={`chat-message chat-message--${message.role}`} key={`${message.role}-${index}`}>
                {message.isPending && !message.content && <span className="chat-thinking"><i /><i /><i /> Thinking</span>}
                {message.content && (message.role === 'assistant' ? <MarkdownMessage content={message.content} /> : <p>{message.content}</p>)}
                {message.stopped && <small className="chat-stopped">Stopped</small>}
                {message.sources?.length > 0 && !message.isPending && (
                  <p className="chat-sources">
                    <span>Based on:</span>
                    {message.sources.map((source) => <span className="chat-source-chip" key={source.title}>{source.title}</span>)}
                  </p>
                )}
                {message.suggestions?.length > 0 && (
                  <div className="chat-project-suggestions" aria-label="Recommended projects">
                    {message.suggestions.map((project) => (
                      <button className="chat-project-card" key={project.slug} type="button" onClick={() => onNavigateProject(project)}>
                        <span>{project.title}</span>
                        {project.summary && <small>{project.summary}</small>}
                        <b>View project <span aria-hidden="true">→</span></b>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {messages.length === 1 && !isStreaming && (
              <div className="chat-starters" aria-label="Suggested questions">
                {starterQuestions.map((question) => (
                  <button key={question} type="button" onClick={() => sendMessage(question)}>{question}</button>
                ))}
              </div>
            )}
          </div>

          {error && <p className="chat-error" role="alert">{error}</p>}
          <div className="chat-composer">
            <textarea
              ref={inputRef}
              value={draft}
              maxLength={2000}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about Chad’s work…"
              aria-label="Ask a question about Chad's portfolio"
              rows="1"
              disabled={isStreaming}
            />
            {isStreaming ? (
              <button className="chat-stop-button" type="button" onClick={stopResponse} aria-label="Stop the answer">
                <span aria-hidden="true">■</span>
              </button>
            ) : (
              <button type="button" onClick={() => sendMessage()} disabled={!draft.trim()} aria-label="Send question">
                <span aria-hidden="true">↑</span>
              </button>
            )}
          </div>
          <p className="chat-input-hint">Enter to send · Shift+Enter for a new line</p>
        </section>
      )}
      <button
        ref={launcherRef}
        className={isOpen ? 'chat-launcher is-open' : 'chat-launcher'}
        type="button"
        onClick={onToggle}
        aria-label={isOpen ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        aria-expanded={isOpen}
        aria-controls="chat-panel"
      >
        <span className="chat-mascot-avatar" aria-hidden="true"><img src={mascotSrc} alt="" /></span>
        <span className="chat-launcher-label">Talk to me</span>
      </button>
    </aside>
  );
}
