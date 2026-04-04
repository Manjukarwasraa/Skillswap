import React, { useState } from 'react';

var STEPS = [
  {
    icon: '👋',
    title: 'Welcome to SkillSwap!',
    desc: 'SkillSwap is a peer-to-peer skill sharing platform. You can teach what you know and learn what you want — all in one place.'
  },
  {
    icon: '🎓',
    title: 'Become a Mentor',
    desc: 'Click "Host Session" in the navbar to create a session. Set a title, description, category, date and max participants. Your session goes live immediately!'
  },
  {
    icon: '📚',
    title: 'Join as a Learner',
    desc: 'Browse sessions on the Sessions page. Click "Request to Join" on any session. The mentor will approve or reject your request — check status in your Dashboard.'
  },
  {
    icon: '💬',
    title: 'Live Chat',
    desc: 'Once your booking is approved, a Live Chat section appears on the session page. Both mentor and approved learners can chat in real time.'
  },
  {
    icon: '⭐',
    title: 'Rate & Review',
    desc: 'After the mentor marks a session as completed, you can leave a star rating and written review. Your feedback helps the community!'
  },
  {
    icon: '🔔',
    title: 'Notifications',
    desc: 'The bell icon in the navbar shows your notifications. You\'ll be notified when sessions are rescheduled, updated, or completed.'
  }
];

export default function OnboardingModal(props) {
  var [step, setStep] = useState(0);

  function handleNext() {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      props.onClose();
    }
  }

  function handleSkip() {
    props.onClose();
  }

  var current = STEPS[step];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative">
        {/* Skip */}
        <button onClick={handleSkip} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-sm">
          Skip
        </button>

        {/* Step indicator */}
        <div className="flex gap-1.5 mb-6 justify-center">
          {STEPS.map(function(_, i) {
            return (
              <div key={i} className={'h-1.5 rounded-full transition-all ' + (i === step ? 'bg-indigo-600 w-6' : 'bg-gray-200 w-3')} />
            );
          })}
        </div>

        {/* Content */}
        <div className="text-center">
          <div className="text-5xl mb-4">{current.icon}</div>
          <h2 className="text-xl font-bold text-gray-800 mb-3">{current.title}</h2>
          <p className="text-gray-500 text-sm leading-relaxed">{current.desc}</p>
        </div>

        {/* Navigation */}
        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button onClick={function() { setStep(step - 1); }}
              className="flex-1 border border-gray-300 text-gray-600 py-2.5 rounded-xl hover:bg-gray-50 transition text-sm font-medium">
              Back
            </button>
          )}
          <button onClick={handleNext}
            className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl hover:bg-indigo-700 transition text-sm font-semibold">
            {step === STEPS.length - 1 ? "Let's Go! 🚀" : 'Next'}
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-3">{step + 1} of {STEPS.length}</p>
      </div>
    </div>
  );
}
