import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import SessionCard from '../components/SessionCard';

var CATEGORIES = ['All', 'Python', 'JavaScript', 'Public Speaking', 'Excel', 'Design', 'Marketing', 'Data Science', 'Writing'];

export default function Sessions() {
  var [sessions, setSessions] = useState([]);
  var [loading, setLoading] = useState(true);
  var [search, setSearch] = useState('');
  var [category, setCategory] = useState('All');
  var [searchInput, setSearchInput] = useState('');

  useEffect(function() {
    fetchSessions();
  }, [category, search]);

  function fetchSessions() {
    setLoading(true);
    var params = {};
    if (category && category !== 'All') params.category = category;
    if (search) params.search = search;

    api.get('/sessions', { params: params })
      .then(function(res) {
        setSessions(res.data);
        setLoading(false);
      })
      .catch(function(err) {
        console.error('Failed to load sessions:', err);
        setLoading(false);
      });
  }

  function handleSearch(e) {
    e.preventDefault();
    setSearch(searchInput);
  }

  function handleCategoryClick(cat) {
    setCategory(cat);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Browse Sessions</h1>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <input
          name="search"
          value={searchInput}
          onChange={function(e) { setSearchInput(e.target.value); }}
          placeholder="Search sessions..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button type="submit" className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition">
          Search
        </button>
      </form>

      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map(function(cat) {
          return (
            <button
              key={cat}
              onClick={function() { handleCategoryClick(cat); }}
              className={cat === category
                ? 'px-4 py-1.5 rounded-full text-sm font-medium border bg-indigo-600 text-white border-indigo-600'
                : 'px-4 py-1.5 rounded-full text-sm font-medium border border-gray-300 text-gray-600 hover:border-indigo-400'}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-20">Loading sessions...</div>
      ) : sessions.length === 0 ? (
        <div className="text-center text-gray-400 py-20">No sessions found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map(function(s) {
            return <SessionCard key={s._id} session={s} />;
          })}
        </div>
      )}
    </div>
  );
}
