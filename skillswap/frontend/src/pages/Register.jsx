import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

var SKILLS = ['Python', 'JavaScript', 'Public Speaking', 'Excel', 'Design', 'Marketing', 'Data Science', 'Writing'];

export default function Register() {
  var auth = useAuth();
  var navigate = useNavigate();
  var [name, setName] = useState('');
  var [email, setEmail] = useState('');
  var [password, setPassword] = useState('');
  var [skillsOffered, setSkillsOffered] = useState([]);
  var [skillsWanted, setSkillsWanted] = useState([]);
  var [error, setError] = useState('');
  var [loading, setLoading] = useState(false);

  function toggleSkill(list, setList, skill) {
    if (list.includes(skill)) {
      setList(list.filter(function(s) { return s !== skill; }));
    } else {
      setList(list.concat([skill]));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await auth.register({
        name: name,
        email: email,
        password: password,
        skillsOffered: skillsOffered,
        skillsWanted: skillsWanted
      });
      navigate('/dashboard');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Registration failed. Please try again.');
      }
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-2xl shadow-md p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Create your account</h2>
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Your Name"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={name}
            onChange={function(e) { setName(e.target.value); }}
          />
          <input
            type="email"
            placeholder="Email"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={email}
            onChange={function(e) { setEmail(e.target.value); }}
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            required
            minLength={6}
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={password}
            onChange={function(e) { setPassword(e.target.value); }}
          />

          <div>
            <p className="text-sm text-gray-600 mb-2">Skills you can teach:</p>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map(function(skill) {
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={function() { toggleSkill(skillsOffered, setSkillsOffered, skill); }}
                    className={skillsOffered.includes(skill)
                      ? 'px-3 py-1 rounded-full text-sm bg-indigo-600 text-white border border-indigo-600'
                      : 'px-3 py-1 rounded-full text-sm border border-gray-300 text-gray-600 hover:border-indigo-400'}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-600 mb-2">Skills you want to learn:</p>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map(function(skill) {
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={function() { toggleSkill(skillsWanted, setSkillsWanted, skill); }}
                    className={skillsWanted.includes(skill)
                      ? 'px-3 py-1 rounded-full text-sm bg-purple-600 text-white border border-purple-600'
                      : 'px-3 py-1 rounded-full text-sm border border-gray-300 text-gray-600 hover:border-indigo-400'}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}
