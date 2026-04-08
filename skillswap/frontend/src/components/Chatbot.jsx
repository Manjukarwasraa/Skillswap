import React, { useState, useEffect, useRef } from 'react';

// ── FAQ data ──────────────────────────────────────────────────────────────────
var FAQS = [
  {
    question: 'What is SkillSwap?',
    icon: '🌐',
    keywords: ['what is skillswap', 'about skillswap', 'what is this', 'tell me about'],
    answer: 'SkillSwap is a peer-to-peer skill sharing platform where anyone can teach what they know and learn what they want. You can host sessions as a mentor or join sessions as a learner — all for free!'
  },
  {
    question: 'How do I get started?',
    icon: '🚀',
    keywords: ['how to use', 'get started', 'how does it work', 'how do i start', 'begin'],
    answer: 'Getting started is simple:\n1. Sign up for a free account\n2. Browse sessions on the Sessions page\n3. Click "Request to Join" on a session you like\n4. Once the mentor approves, you can attend, chat, and access resources!'
  },
  {
    question: 'How do I become a mentor?',
    icon: '🎓',
    keywords: ['how to become mentor', 'become a mentor', 'host session', 'create session', 'teach'],
    answer: 'To become a mentor, log in and click "Host Session" in the navbar. Fill in your session title, description, category, date, and max participants. Your session will be listed publicly for learners to find!'
  },
  {
    question: 'How do I join a session?',
    icon: '🙋',
    keywords: ['how to book', 'how to join', 'join a session', 'book a session', 'enroll', 'request to join'],
    answer: 'To join a session:\n1. Go to Browse Sessions\n2. Find a session you like\n3. Click "Request to Join"\n4. Wait for the mentor to approve your request\n5. Check your Dashboard → My Requests for status updates'
  },
  {
    question: 'Can I be both a mentor and learner?',
    icon: '🔄',
    keywords: ['switch role', 'change role', 'both mentor and learner', 'dual role', 'mentor and learner'],
    answer: 'You can be both a mentor and a learner simultaneously! Host your own sessions to teach others, and join other sessions to keep learning. No role switching needed — just do both!'
  },
  {
    question: 'How do I upload notes or PPT?',
    icon: '📤',
    keywords: ['upload notes', 'upload ppt', 'upload pdf', 'resources', 'materials', 'how to upload'],
    answer: 'Mentors can upload session resources from the session page:\n• Click "+ Add Resource"\n• Choose "Notes/PPT" for PDF or PowerPoint files\n• Or choose "Video" to upload a video or paste a YouTube/Drive link\nApproved learners can then download or watch these materials.'
  },
  {
    question: 'How do I join a meeting?',
    icon: '🎥',
    keywords: ['how to join meeting', 'join meeting', 'meeting link', 'zoom', 'google meet', 'video call', 'online class'],
    answer: 'Mentors can add a meeting link (Zoom, Google Meet, Microsoft Teams) to their session. Once added:\n• Approved learners will see a "Join Meeting" button on the session page\n• Click it to open the meeting in a new tab\nMeeting links are only visible to approved learners.'
  },
  {
    question: 'What if I miss a class?',
    icon: '😔',
    keywords: ['miss class', 'missed session', 'absent', 'skip', 'missed class', 'recording'],
    answer: 'If you miss a session, check the session page for:\n• Uploaded notes or PPT slides from the mentor\n• Video recordings or links\n• Assignment instructions\nYou can also use the live chat to ask the mentor questions.'
  },
  {
    question: 'How do assignments work?',
    icon: '📝',
    keywords: ['assignment', 'homework', 'how assignments work', 'submit assignment', 'deadline'],
    answer: 'Here\'s how assignments work:\n• Mentors upload assignment files with a title and deadline\n• Approved learners can download the file and upload their submission\n• Mentors can view all submissions from the session page\n• A countdown timer shows how much time is left before the deadline'
  },
  {
    question: 'How do I contact my mentor?',
    icon: '💬',
    keywords: ['contact mentor', 'message mentor', 'talk to mentor', 'reach mentor'],
    answer: 'You can contact your mentor through the Live Chat on the session page. The chat is available to the mentor and all approved learners. Just type your message and hit Send!'
  },
  {
    question: 'How do notifications work?',
    icon: '🔔',
    keywords: ['notification', 'bell', 'alert', 'updates', 'notify'],
    answer: 'Notifications appear in the bell icon (🔔) in the top navbar. You\'ll be notified when:\n• Your booking is approved\n• A session is rescheduled or updated\n• A session is marked as completed\n• A meeting link is added\nUnread notifications show a red badge count.'
  },
  {
    question: 'How do I leave a review?',
    icon: '⭐',
    keywords: ['review', 'rating', 'feedback', 'rate session', 'stars'],
    answer: 'After a session is marked as completed by the mentor, approved learners can leave a star rating (1–5) and a written review. Reviews are visible to everyone on the session page.'
  },
  {
    question: 'How does booking approval work?',
    icon: '✅',
    keywords: ['approve', 'reject', 'pending', 'request status', 'booking status'],
    answer: 'Mentors can approve or reject booking requests from their Dashboard under "Pending Join Requests". Learners can check their request status in Dashboard → My Requests tab.'
  },
  {
    question: 'Is SkillSwap free?',
    icon: '💰',
    keywords: ['free', 'cost', 'price', 'pay', 'payment', 'money', 'charge'],
    answer: 'SkillSwap is completely free to use! There are no charges for hosting sessions, joining sessions, or accessing any features on the platform.'
  },
  {
    question: 'How do I delete a session?',
    icon: '🗑️',
    keywords: ['delete session', 'cancel session', 'remove session'],
    answer: 'Mentors can delete their sessions from:\n• The Dashboard → Hosted tab → Delete button\n• The session detail page → Delete button\nNote: Deleting a session is permanent and cannot be undone.'
  },
  {
    question: 'How do I reschedule a session?',
    icon: '📅',
    keywords: ['edit session', 'reschedule', 'update session', 'change date', 'modify session'],
    answer: 'Mentors can edit session details (title, description, date, etc.) using the "Edit / Reschedule" button on the session page or Dashboard. Approved learners will automatically receive a notification about any changes.'
  },
  {
    question: 'I forgot my password. What do I do?',
    icon: '🔑',
    keywords: ['password', 'forgot password', 'reset password', 'change password'],
    answer: 'Currently there is no password reset feature. Please make sure to remember your password when signing up. We recommend using a password manager!'
  },
  {
    question: 'What skill categories are available?',
    icon: '🗂️',
    keywords: ['category', 'topics', 'subjects', 'what skills', 'available sessions'],
    answer: 'SkillSwap offers sessions in many categories including:\n• Programming & Tech\n• Design & Creativity\n• Marketing & Business\n• Public Speaking\n• Data Science\n• Writing & Communication\n...and more! Browse the Sessions page to explore everything available.'
  },
  {
    question: 'How does live chat work?',
    icon: '💭',
    keywords: ['live chat', 'chat feature', 'real time chat', 'messaging'],
    answer: 'Live chat is available on every session page for the mentor and all approved learners. Messages are delivered in real time using WebSockets. Chat history is saved so you can scroll back through previous messages.'
  },
  {
    question: 'How do I mark a session as completed?',
    icon: '🏁',
    keywords: ['mark complete', 'complete session', 'session completed', 'finish session'],
    answer: 'Mentors can mark a session as completed using the "Mark as Completed" button on the session detail page or Dashboard. This notifies all approved learners and enables them to leave a review. Mentors can also toggle it back to "Not Completed" if needed.'
  }
];

// ── Keyword matcher ───────────────────────────────────────────────────────────
function getBotReply(input) {
  var lower = input.toLowerCase().trim();
  for (var i = 0; i < FAQS.length; i++) {
    var faq = FAQS[i];
    // Match by question label first (for when user clicks a topic)
    if (lower === faq.question.toLowerCase()) return faq.answer;
    for (var j = 0; j < faq.keywords.length; j++) {
      if (lower.includes(faq.keywords[j])) return faq.answer;
    }
  }
  return "I'm not sure about that one. Tap \"All Topics\" to browse all questions, or try asking about joining sessions, hosting, assignments, meetings, or notifications.";
}

// ── Renders bot message with bullet/numbered list support ─────────────────────
function BotMessage({ text }) {
  var lines = text.split('\n');
  return (
    <div className="text-sm text-gray-700 leading-relaxed space-y-0.5">
      {lines.map(function(line, i) {
        if (line.startsWith('•') || line.match(/^\d+\./)) {
          return <p key={i} className="ml-2">{line}</p>;
        }
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function Chatbot() {
  var [open, setOpen] = useState(false);
  // 'chat' | 'topics'
  var [view, setView] = useState('chat');
  var [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! 👋 I\'m your SkillSwap assistant.\n\nType your question below, or tap "All Topics" to browse everything I can help with!' }
  ]);
  var [input, setInput] = useState('');
  var [hasOpened, setHasOpened] = useState(false);
  var [typing, setTyping] = useState(false);
  var bottomRef = useRef(null);
  var inputRef = useRef(null);

  // Auto-open once for first-time visitors
  useEffect(function() {
    var seen = localStorage.getItem('chatbot_seen');
    if (!seen) {
      setTimeout(function() {
        setOpen(true);
        setHasOpened(true);
        localStorage.setItem('chatbot_seen', 'true');
      }, 2500);
    }
  }, []);

  useEffect(function() {
    if (bottomRef.current && view === 'chat') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, typing, view]);

  useEffect(function() {
    if (open && view === 'chat' && inputRef.current) {
      setTimeout(function() { inputRef.current && inputRef.current.focus(); }, 100);
    }
  }, [open, view]);

  function sendMessage(text) {
    var trimmed = text.trim();
    if (!trimmed) return;
    // Switch to chat view so user sees the answer
    setView('chat');
    setMessages(function(prev) { return prev.concat([{ from: 'user', text: trimmed }]); });
    setTyping(true);
    setTimeout(function() {
      setMessages(function(prev) { return prev.concat([{ from: 'bot', text: getBotReply(trimmed) }]); });
      setTyping(false);
    }, 500 + Math.random() * 300);
  }

  function handleSend(e) {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input);
    setInput('');
  }

  function handleToggle() {
    setOpen(function(prev) { return !prev; });
    setHasOpened(true);
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {open && (
        <div
          className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
          style={{ height: '520px' }}>

          {/* ── Header ─────────────────────────────────────────────────────── */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-indigo-600 font-bold text-sm shadow-sm">
                S
              </div>
              <div>
                <p className="text-white font-semibold text-sm">SkillSwap Assistant</p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                  <p className="text-indigo-200 text-xs">Online · Always here to help</p>
                </div>
              </div>
            </div>
            <button
              onClick={function() { setOpen(false); }}
              aria-label="Close chat"
              className="text-white hover:text-indigo-200 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-indigo-500 transition text-lg leading-none">
              ✕
            </button>
          </div>

          {/* ── Tab bar ────────────────────────────────────────────────────── */}
          <div className="flex shrink-0 border-b border-gray-100 bg-white">
            <button
              onClick={function() { setView('chat'); }}
              className={'flex-1 py-2 text-xs font-semibold transition ' +
                (view === 'chat'
                  ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                  : 'text-gray-500 hover:text-indigo-500')}>
              💬 Chat
            </button>
            <button
              onClick={function() { setView('topics'); }}
              className={'flex-1 py-2 text-xs font-semibold transition ' +
                (view === 'topics'
                  ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                  : 'text-gray-500 hover:text-indigo-500')}>
              📋 All Topics ({FAQS.length})
            </button>
          </div>

          {/* ── CHAT VIEW ──────────────────────────────────────────────────── */}
          {view === 'chat' && (
            <React.Fragment>
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50">
                {messages.map(function(m, i) {
                  var isUser = m.from === 'user';
                  return (
                    <div key={i} className={isUser ? 'flex justify-end' : 'flex justify-start items-end gap-2'}>
                      {!isUser && (
                        <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0 mb-0.5">
                          S
                        </div>
                      )}
                      <div className={isUser
                        ? 'bg-indigo-600 text-white text-sm px-3.5 py-2.5 rounded-2xl rounded-tr-sm max-w-[240px] leading-relaxed'
                        : 'bg-white text-gray-700 px-3.5 py-2.5 rounded-2xl rounded-tl-sm max-w-[240px] shadow-sm border border-gray-100'}>
                        {isUser
                          ? <p className="text-sm leading-relaxed">{m.text}</p>
                          : <BotMessage text={m.text} />}
                      </div>
                    </div>
                  );
                })}

                {/* Typing indicator */}
                {typing && (
                  <div className="flex justify-start items-end gap-2">
                    <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      S
                    </div>
                    <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 flex items-center gap-1">
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSend} className="flex gap-2 px-3 py-3 bg-white border-t border-gray-100 shrink-0">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={function(e) { setInput(e.target.value); }}
                  placeholder="Type your question..."
                  disabled={typing}
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  aria-label="Send message"
                  className="bg-indigo-600 text-white w-9 h-9 rounded-xl flex items-center justify-center hover:bg-indigo-700 transition disabled:opacity-50 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </form>
            </React.Fragment>
          )}

          {/* ── TOPICS VIEW ────────────────────────────────────────────────── */}
          {view === 'topics' && (
            <div className="flex-1 overflow-y-auto bg-gray-50">
              {/* Hint */}
              <p className="text-xs text-gray-400 text-center pt-3 pb-1 px-4">
                Tap any question to get an instant answer
              </p>

              <div className="px-3 pb-3 space-y-1.5">
                {FAQS.map(function(faq, idx) {
                  return (
                    <button
                      key={idx}
                      onClick={function() { sendMessage(faq.question); }}
                      disabled={typing}
                      className="w-full flex items-center gap-3 bg-white hover:bg-indigo-50 border border-gray-100 hover:border-indigo-200 rounded-xl px-3 py-2.5 text-left transition group disabled:opacity-50">
                      <span className="text-lg shrink-0">{faq.icon}</span>
                      <span className="text-sm text-gray-700 group-hover:text-indigo-700 font-medium leading-snug">
                        {faq.question}
                      </span>
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-gray-300 group-hover:text-indigo-400 shrink-0 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Toggle button ───────────────────────────────────────────────────── */}
      <button
        onClick={handleToggle}
        aria-label={open ? 'Close chat' : 'Open chat assistant'}
        className="w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-xl flex items-center justify-center transition-all duration-200 relative">
        <span className="text-2xl">{open ? '✕' : '💬'}</span>
        {!hasOpened && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse" />
        )}
      </button>
    </div>
  );
}
