import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  var auth = useAuth();
  var navigate = useNavigate();

  function handleLogout() {
    auth.logout();
    navigate('/');
  }

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-indigo-600">SkillSwap</Link>
        <div className="flex items-center gap-4">
          <Link to="/sessions" className="text-gray-600 hover:text-indigo-600 transition">Browse</Link>
          {auth.user ? (
            <React.Fragment>
              <Link to="/create-session" className="text-gray-600 hover:text-indigo-600 transition">Host Session</Link>
              <Link to="/dashboard" className="text-gray-600 hover:text-indigo-600 transition">Dashboard</Link>
              <button
                onClick={handleLogout}
                className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition text-sm"
              >
                Logout
              </button>
            </React.Fragment>
          ) : (
            <React.Fragment>
              <Link to="/login" className="text-gray-600 hover:text-indigo-600 transition">Login</Link>
              <Link to="/register" className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition text-sm">
                Sign Up
              </Link>
            </React.Fragment>
          )}
        </div>
      </div>
    </nav>
  );
}
