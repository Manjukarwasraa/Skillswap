import React, { useState, useEffect, useRef } from 'react';

var FAQS = [
  {
    keywords: ['what is skillswap', 'about', 'platform', 'skillswap'],
    answer: 'SkillSwap is a peer-to-peer skill sharing platform where anyone can teach what they know and learn what they want. You can host sessions as a mentor or join sessions as a learner.'
  },
  {
    keywords: ['how to use', 'get started', 'begin', 'start'],
    answer: 'Getting started is easy! 1) Sign up for a free account. 2) Browse sessions on the Sessions page. 3) Request to join a session you like. 4) Once the mentor approves, you can attend and chat!'
  },
  {
    keywords: ['mentor', 'teach', 'host', 'create session'],
    answer: 'To become a mentor, simply click "Host Session" after logging in. Fill in the session details like title, description, category, date and max participants. Your session will be listed publicly.'
  },
  {
    keywords: ['learner', 'join', 'book', 'enroll', 'request'],
    answer: 'To join a session, go to Browse Sessions, find one you like, and click "Request to Join". The mentor will review your request and approve or reject it. You\'ll see the status in your Dashboard.'
  },
  {
    keywords: ['switch role', 'both mentor and learner', 'mentor and learner'],
    answer: 'You can be both a mentor and a learner at the same time! Host your own sessions to teach, and join other sessions to learn. There\'s no need to switch — just do both!'
  },
  {
    keywords: ['chat', 'message', 'communicate', 'talk'],
    answer: 'Live chat is available on the session page once your booking is approved. Both the mentor and approved learners can chat in real time during the session.'
  },
  {
    keywords: ['review', 'rating', 'feedback', 'rate'],
    answer: 'After a session is marked as completed by the mentor, approved learners can leave a star rating and written review on the session page.'
  },
  {
    keywords: ['approve', 'reject', 'pending', 'request status'],
    answer: 'Mentors can approve or reject booking requests from their Dashboard. Learners can check the status of their requests in Dashboard → My Requests tab.'
  },
  {
    keywords: ['delete session', 'cancel session', 'remove session'],
    answer: 'Mentors can delete their sessions from the Dashboard (Hosted tab) or from the session detail page using the Delete button.'
  },
  {
    keywords: ['edit session', 'reschedule', 'update session', 'change date'],
    answer: 'Mentors can edit or reschedule sessions using the Edit button on the session page or Dashboard. Approved learners will automatically receive a notification about the change.'
  },
  {
    keywords: ['notification', 'bell', 'alert'],
    answer: 'Notifications appear in the bell icon in the top navbar. You\'ll get notified when a session is rescheduled, updated, or completed.'
  },
  {
    keywords: ['password', 'forgot', 'reset'],
    answer: 'Currently there is no password reset feature. Please make sure to remember your password when signing up.'
  },
  {
    keywords: ['free', 'cost', 'price', 'pay'],
    answer: 'SkillSwap is completely free to use! There are no charges for hosting or joining sessions.'
  },
  {
    keywords: ['hello', 'hi', 'hey', 'help'],
    answer: 'Hi there! 👋 I\'m the SkillSwap assistant. Ask me anything about how the platform works!'
  }
];

function getBotReply(input) {
  var lower = input.toLowerCase();
  for (var i = 0; i < FAQS.length; i++) {
    var faq = FAQS[i];
    for (var j = 0; j < faq.keywords.length; j++) {
      if (lower.includes(faq.keywords[j])) {
        return faq.answer;
      }
    }
  }
  return "I'm not sure about that. Try asking about: how to join a session, how to host, live chat, reviews, notifications, or roles. You can also browse the Sessions page to explore!";
}

export default function Chatbot() {
  var [open, setOpen] = useState(false);
  var [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! 👋 I\'m your SkillSwap assistant. Ask me anything about the platform!' }
  ]);
  var [input, setInput] = useState('');
  var [hasOpened, setHasOpened] = useState(false);
  var bottomRef = useRef(null);

  // Auto-open for first-time visitors
  useEffect(function() {
    var seen = localStorage.getItem('chatbot_seen');
    if (!seen) {
      setTimeout(function() {
        setOpen(true);
        setHasOpened(true);
        localStorage.setItem('chatbot_seen', 'true');
      }, 2000);
    }
  }, []);

  useEffect(function() {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  function handleSend(e) {
    e.preventDefault();
    var text = input.trim();
    if (!text) return;

    var userMsg = { from: 'user', text: text };
    var botMsg = { from: 'bot', text: getBotReply(text) };

    setMessages(function(prev) { return prev.concat([userMsg, botMsg]); });
    setInput('');
  }

  function handleToggle() {
    setOpen(!open);
    setHasOpened(true);
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat window */}
      {open && (
        <div className="mb-3 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
          style={{ height: '420px' }}>
          {/* Header */}
          <div className="bg-indigo-600 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-indigo-600 font-bold text-sm">S</div>
              <div>
                <p className="text-white font-semibold text-sm">SkillSwap Assistant</p>
                <p className="text-indigo-200 text-xs">Always here to help</p>
              </div>
            </div>
            <button onClick={function() { setOpen(false); }} className="text-white hover:text-indigo-200 text-lg">✕</button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50">
            {messages.map(function(m, i) {
              return (
                <div key={i} className={m.from === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                  <div className={m.from === 'user'
                    ? 'bg-indigo-600 text-white text-sm px-3 py-2 rounded-2xl rounded-tr-sm max-w-xs'
                    : 'bg-white text-gray-700 text-sm px-3 py-2 rounded-2xl rounded-tl-sm max-w-xs shadow-sm border border-gray-100'}>
                    {m.text}
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Quick questions */}
          <div className="px-3 py-2 bg-white border-t border-gray-100 flex gap-1 flex-wrap">
            {['How to join?', 'How to host?', 'Live chat?'].map(function(q) {
              return (
                <button key={q} onClick={function() {
                  var botReply = getBotReply(q);
                  setMessages(function(prev) { return prev.concat([{ from: 'user', text: q }, { from: 'bot', text: botReply }]); });
                }}
                  className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full hover:bg-indigo-100 transition">
                  {q}
                </button>
              );
            })}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="flex gap-2 px-3 py-3 bg-white border-t border-gray-100">
            <input
              value={input}
              onChange={function(e) { setInput(e.target.value); }}
              placeholder="Ask something..."
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button type="submit" className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
              ➤
            </button>
          </form>
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={handleToggle}
        className="w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg flex items-center justify-center text-2xl transition relative"
      >
        {open ? '✕' : '💬'}
        {!hasOpened && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse" />
        )}
      </button>
    </div>
  );
}
