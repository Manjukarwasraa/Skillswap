import { Link } from 'react-router-dom';

const CATEGORIES = ['Python', 'JavaScript', 'Public Speaking', 'Excel', 'Design', 'Marketing', 'Data Science', 'Writing'];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white py-24 px-4 text-center">
        <h1 className="text-5xl font-bold mb-4">Learn from peers. Teach what you know.</h1>
        <p className="text-xl text-indigo-100 mb-8 max-w-xl mx-auto">
          SkillSwap connects learners and mentors for short, focused skill sessions.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/sessions" className="bg-white text-indigo-600 font-semibold px-6 py-3 rounded-xl hover:bg-indigo-50 transition">
            Browse Sessions
          </Link>
          <Link to="/register" className="border border-white text-white font-semibold px-6 py-3 rounded-xl hover:bg-white hover:text-indigo-600 transition">
            Get Started
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">Explore Categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {CATEGORIES.map(cat => (
            <Link
              key={cat}
              to={`/sessions?category=${cat}`}
              className="bg-white border border-gray-200 rounded-xl p-4 text-center font-medium text-gray-700 hover:border-indigo-400 hover:text-indigo-600 transition shadow-sm"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-10 text-gray-800">How it works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Create a profile', desc: 'Sign up and list the skills you can teach or want to learn.' },
              { step: '2', title: 'Find or host sessions', desc: 'Browse available sessions or create your own to teach others.' },
              { step: '3', title: 'Learn & grow', desc: 'Attend sessions, rate mentors, and build your skill set.' }
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 font-bold text-xl flex items-center justify-center mb-4">{step}</div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
