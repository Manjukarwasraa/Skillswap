import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

var CATEGORIES = ['Python', 'JavaScript', 'Public Speaking', 'Excel', 'Design', 'Marketing', 'Data Science', 'Writing'];

var inputCls = 'w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400';

export default function CreateSession() {
  var navigate = useNavigate();
  var [title, setTitle] = useState('');
  var [description, setDescription] = useState('');
  var [category, setCategory] = useState('');
  var [date, setDate] = useState('');
  var [maxParticipants, setMaxParticipants] = useState(10);
  var [error, setError] = useState('');
  var [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!title || !description || !category || !date) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      var res = await api.post('/sessions', {
        title: title,
        description: description,
        category: category,
        date: date,
        maxParticipants: Number(maxParticipants)
      });
      navigate('/sessions/' + res.data._id);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to create session. Please try again.');
      }
    }
    setLoading(false);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Host a Session</h1>
      {error && <p className="text-red-500 text-sm mb-4 bg-red-50 px-4 py-2 rounded-lg">{error}</p>}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-5">

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            required
            placeholder="e.g. Python Basics for Beginners"
            className={inputCls}
            value={title}
            onChange={function(e) { setTitle(e.target.value); }}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            required
            rows={4}
            placeholder="What will you cover in this session?"
            className={inputCls + ' resize-none'}
            value={description}
            onChange={function(e) { setDescription(e.target.value); }}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              required
              className={inputCls}
              value={category}
              onChange={function(e) { setCategory(e.target.value); }}
            >
              <option value="">Select category</option>
              {CATEGORIES.map(function(c) {
                return <option key={c} value={c}>{c}</option>;
              })}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants</label>
            <input
              type="number"
              min={1}
              max={50}
              className={inputCls}
              value={maxParticipants}
              onChange={function(e) { setMaxParticipants(e.target.value); }}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
          <input
            type="datetime-local"
            required
            className={inputCls}
            value={date}
            onChange={function(e) { setDate(e.target.value); }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
        >
          {loading ? 'Creating...' : 'Create Session'}
        </button>
      </form>
    </div>
  );
}
