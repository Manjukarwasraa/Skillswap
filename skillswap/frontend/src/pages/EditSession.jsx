import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

var CATEGORIES = ['Python', 'JavaScript', 'Public Speaking', 'Excel', 'Design', 'Marketing', 'Data Science', 'Writing'];
var inputCls = 'w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400';

export default function EditSession() {
  var params = useParams();
  var id = params.id;
  var navigate = useNavigate();
  var auth = useAuth();

  var [title, setTitle] = useState('');
  var [description, setDescription] = useState('');
  var [category, setCategory] = useState('');
  var [date, setDate] = useState('');
  var [maxParticipants, setMaxParticipants] = useState(10);
  var [error, setError] = useState('');
  var [success, setSuccess] = useState('');
  var [loading, setLoading] = useState(false);
  var [fetching, setFetching] = useState(true);

  useEffect(function() {
    api.get('/sessions/' + id)
      .then(function(res) {
        var s = res.data;
        // Check this user is the mentor — compare as strings
        var userId = auth.user ? (auth.user.id || (auth.user._id && auth.user._id.toString())) : null;
        if (!userId || !s.mentorId || s.mentorId.toString() !== userId.toString()) {
          navigate('/dashboard');
          return;
        }
        setTitle(s.title);
        setDescription(s.description);
        setCategory(s.category);
        // Convert ISO date to datetime-local format
        var d = new Date(s.date);
        var pad = function(n) { return n < 10 ? '0' + n : '' + n; };
        var local = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
        setDate(local);
        setMaxParticipants(s.maxParticipants);
        setFetching(false);
      })
      .catch(function() {
        navigate('/dashboard');
      });
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.put('/sessions/' + id + '/edit', {
        title: title,
        description: description,
        category: category,
        date: date,
        maxParticipants: Number(maxParticipants)
      });
      setSuccess('Session updated! Approved learners have been notified.');
      setTimeout(function() { navigate('/sessions/' + id); }, 1500);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to update session. Please try again.');
      }
    }
    setLoading(false);
  }

  if (fetching) {
    return <div className="text-center py-20 text-gray-400">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Edit Session</h1>
      {error && <p className="text-red-500 text-sm mb-4 bg-red-50 px-4 py-2 rounded-lg">{error}</p>}
      {success && <p className="text-green-600 text-sm mb-4 bg-green-50 px-4 py-2 rounded-lg">{success}</p>}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-5">

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input required className={inputCls} value={title}
            onChange={function(e) { setTitle(e.target.value); }} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea required rows={4} className={inputCls + ' resize-none'} value={description}
            onChange={function(e) { setDescription(e.target.value); }} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select required className={inputCls} value={category}
              onChange={function(e) { setCategory(e.target.value); }}>
              <option value="">Select category</option>
              {CATEGORIES.map(function(c) { return <option key={c} value={c}>{c}</option>; })}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants</label>
            <input type="number" min={1} max={50} className={inputCls} value={maxParticipants}
              onChange={function(e) { setMaxParticipants(e.target.value); }} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
          <input type="datetime-local" required className={inputCls} value={date}
            onChange={function(e) { setDate(e.target.value); }} />
          <p className="text-xs text-gray-400 mt-1">Changing the date will notify all approved learners.</p>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-60">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={function() { navigate('/sessions/' + id); }}
            className="px-6 py-3 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
