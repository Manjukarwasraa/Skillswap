import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Navbar() {
  var auth = useAuth();
  var navigate = useNavigate();
  var [notifications, setNotifications] = useState([]);
  var [showNotif, setShowNotif] = useState(false);
  var [mobileOpen, setMobileOpen] = useState(false);
  var dropdownRef = useRef(null);

  function fetchNotifications() {
    if (!auth.user) return;
    api.get('/notifications')
      .then(function(res) { setNotifications(res.data); })
      .catch(function() {});
  }

  useEffect(function() {
    fetchNotifications();
    // Poll every 30 seconds for new notifications
    var interval = setInterval(fetchNotifications, 30000);
    return function() { clearInterval(interval); };
  }, [auth.user]);

  // Close dropdown when clicking outside
  useEffect(function() {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotif(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return function() { document.removeEventListener('mousedown', handleClick); };
  }, []);

  function handleLogout() {
    auth.logout();
    navigate('/');
  }

  function handleOpenNotif() {
    setShowNotif(!showNotif);
    var unread = notifications.filter(function(n) { return !n.read; });
    if (unread.length > 0) {
      api.put('/notifications/read-all').catch(function() {});
      setNotifications(function(prev) {
        return prev.map(function(n) { return Object.assign({}, n, { read: true }); });
      });
    }
  }

  var unreadCount = notifications.filter(function(n) { return !n.read; }).length;

  function notifIcon(type) {
    if (type === 'reschedule') return '📅';
    if (type === 'completed') return '✅';
    if (type === 'update') return '✏️';
    if (type === 'meeting') return '🎥';
    if (type === 'assignment') return '📝';
    if (type === 'approval') return '🎉';
    return '🔔';
  }

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-indigo-600">SkillSwap</Link>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-4">
          <Link to="/sessions" className="text-gray-600 hover:text-indigo-600 transition text-sm">Browse</Link>
          {auth.user ? (
            <React.Fragment>
              <Link to="/create-session" className="text-gray-600 hover:text-indigo-600 transition text-sm">Host Session</Link>
              <Link to="/dashboard" className="text-gray-600 hover:text-indigo-600 transition text-sm">Dashboard</Link>

              {/* Notification Bell */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={handleOpenNotif}
                  aria-label="Notifications"
                  className="relative text-gray-600 hover:text-indigo-600 transition p-1 focus:outline-none">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center font-bold px-0.5">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {showNotif && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                      <p className="font-semibold text-gray-800 text-sm">Notifications</p>
                      {unreadCount > 0 && (
                        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">{unreadCount} new</span>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                      {notifications.length === 0 ? (
                        <div className="py-10 text-center">
                          <p className="text-3xl mb-2">🔔</p>
                          <p className="text-gray-400 text-sm">No notifications yet</p>
                        </div>
                      ) : (
                        notifications.map(function(n) {
                          return (
                            <div key={n._id} className={'px-4 py-3 hover:bg-gray-50 transition ' + (n.read ? '' : 'bg-indigo-50')}>
                              <div className="flex gap-3 items-start">
                                <span className="text-lg mt-0.5 shrink-0">{notifIcon(n.type)}</span>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm text-gray-700 leading-snug">{n.message}</p>
                                  <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                                </div>
                                {!n.read && <span className="w-2 h-2 bg-indigo-500 rounded-full mt-1.5 shrink-0" />}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <div className="px-4 py-2 border-t border-gray-100 text-center">
                        <button
                          onClick={function() {
                            api.put('/notifications/read-all').catch(function() {});
                            setNotifications(function(prev) { return prev.map(function(n) { return Object.assign({}, n, { read: true }); }); });
                          }}
                          className="text-xs text-indigo-600 hover:underline">
                          Mark all as read
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button onClick={handleLogout}
                className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
                Logout
              </button>
            </React.Fragment>
          ) : (
            <React.Fragment>
              <Link to="/login" className="text-gray-600 hover:text-indigo-600 transition text-sm">Login</Link>
              <Link to="/register" className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
                Sign Up
              </Link>
            </React.Fragment>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="sm:hidden text-gray-600 hover:text-indigo-600 p-1" onClick={function() { setMobileOpen(!mobileOpen); }} aria-label="Menu">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {mobileOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="sm:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-2">
          <Link to="/sessions" onClick={function() { setMobileOpen(false); }} className="block text-gray-700 py-2 hover:text-indigo-600">Browse Sessions</Link>
          {auth.user ? (
            <React.Fragment>
              <Link to="/create-session" onClick={function() { setMobileOpen(false); }} className="block text-gray-700 py-2 hover:text-indigo-600">Host Session</Link>
              <Link to="/dashboard" onClick={function() { setMobileOpen(false); }} className="block text-gray-700 py-2 hover:text-indigo-600">Dashboard</Link>
              <button onClick={function() { handleLogout(); setMobileOpen(false); }} className="block w-full text-left text-red-500 py-2 hover:text-red-600">Logout</button>
            </React.Fragment>
          ) : (
            <React.Fragment>
              <Link to="/login" onClick={function() { setMobileOpen(false); }} className="block text-gray-700 py-2 hover:text-indigo-600">Login</Link>
              <Link to="/register" onClick={function() { setMobileOpen(false); }} className="block text-gray-700 py-2 hover:text-indigo-600">Sign Up</Link>
            </React.Fragment>
          )}
        </div>
      )}
    </nav>
  );
}
