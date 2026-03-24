import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import { io } from 'socket.io-client';

export default function SessionDetail() {
  var params = useParams();
  var id = params.id;
  var auth = useAuth();
  var user = auth.user;
  var navigate = useNavigate();

  var [session, setSession] = useState(null);
  var [reviews, setReviews] = useState([]);
  var [myBooking, setMyBooking] = useState(null);
  var [ratingScore, setRatingScore] = useState(0);
  var [feedback, setFeedback] = useState('');
  var [reviewSubmitted, setReviewSubmitted] = useState(false);
  var [messages, setMessages] = useState([]);
  var [msgInput, setMsgInput] = useState('');
  var [error, setError] = useState('');
  var [success, setSuccess] = useState('');
  var [completing, setCompleting] = useState(false);
  var socketRef = useRef(null);

  useEffect(function() {
    api.get('/sessions/' + id)
      .then(function(res) { setSession(res.data); })
      .catch(function() {});

    api.get('/reviews/session/' + id)
      .then(function(res) { setReviews(res.data); })
      .catch(function() {});
  }, [id]);

  useEffect(function() {
    if (!user) return;
    api.get('/bookings/my-requests')
      .then(function(res) {
        var found = null;
        for (var i = 0; i < res.data.length; i++) {
          if (res.data[i].sessionId === id) {
            found = res.data[i];
            break;
          }
        }
        if (found) setMyBooking(found);
      })
      .catch(function() {});
  }, [id, user]);

  useEffect(function() {
    if (!user) return;
    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('join_room', id);
    socketRef.current.on('receive_message', function(data) {
      setMessages(function(prev) { return prev.concat([data]); });
    });
    return function() {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [id, user]);

  async function handleRequestBooking() {
    setError('');
    setSuccess('');
    try {
      var res = await api.post('/bookings/request', { sessionId: id });
      setMyBooking(res.data.booking);
      setSuccess('Booking request sent! Waiting for mentor approval.');
    } catch (err) {
      setError(err.response && err.response.data ? err.response.data.message : 'Request failed');
    }
  }

  async function handleReview(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/reviews', { sessionId: id, rating: ratingScore, feedback: feedback });
      setReviewSubmitted(true);
      setSuccess('Your review has been submitted. Thank you!');
      var res = await api.get('/reviews/session/' + id);
      setReviews(res.data);
    } catch (err) {
      setError(err.response && err.response.data ? err.response.data.message : 'Review failed');
    }
  }

  async function handleMarkComplete() {
    setCompleting(true);
    setError('');
    try {
      await api.put('/sessions/' + id + '/complete');
      setSession(function(prev) { return Object.assign({}, prev, { status: 'completed' }); });
      setSuccess('Session marked as completed!');
    } catch (err) {
      setError(err.response && err.response.data ? err.response.data.message : 'Failed to complete session');
    }
    setCompleting(false);
  }

  async function handleDelete() {
    if (!window.confirm('Are you sure you want to delete this session? This cannot be undone.')) return;
    try {
      await api.delete('/sessions/' + id);
      navigate('/sessions');
    } catch (err) {
      setError(err.response && err.response.data ? err.response.data.message : 'Failed to delete session');
    }
  }

  function sendMessage(e) {
    e.preventDefault();
    if (!msgInput.trim()) return;
    socketRef.current.emit('send_message', {
      roomId: id,
      sender: user.name,
      text: msgInput,
      time: new Date().toLocaleTimeString()
    });
    setMsgInput('');
  }

  if (!session) {
    return <div className="text-center py-20 text-gray-400">Loading...</div>;
  }

  var isMentor = user && session.mentorId === user.id;
  var isApproved = myBooking && myBooking.status === 'approved';
  var isPending = myBooking && myBooking.status === 'pending';
  var isRejected = myBooking && myBooking.status === 'rejected';
  var canRequest = user && !isMentor && !myBooking && session.status === 'open';
  var canReview = user && !isMentor && isApproved && session.status === 'completed' && !reviewSubmitted;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">

      {/* Session Info Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-6">
        <div className="flex justify-between items-start mb-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">{session.category}</span>
          <span className={session.status === 'open'
            ? 'text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700'
            : session.status === 'completed'
            ? 'text-xs px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-600'
            : 'text-xs px-2 py-0.5 rounded-full font-medium bg-yellow-100 text-yellow-700'}>
            {session.status === 'completed' ? '✅ Completed' : session.status}
          </span>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">{session.title}</h1>
        <p className="text-gray-600 mb-6">{session.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm text-gray-500 mb-6">
          <div><span className="font-medium text-gray-700">Mentor</span><br />{session.mentorName}</div>
          <div><span className="font-medium text-gray-700">Date</span><br />{new Date(session.date).toLocaleString()}</div>
          <div><span className="font-medium text-gray-700">Spots</span><br />{session.participants.length} / {session.maxParticipants}</div>
        </div>

        {error && <p className="text-red-500 text-sm mb-3 bg-red-50 px-4 py-2 rounded-lg">{error}</p>}
        {success && <p className="text-green-600 text-sm mb-3 bg-green-50 px-4 py-2 rounded-lg">{success}</p>}

        {/* Action area based on booking status */}
        {!user && (
          <button
            onClick={function() { navigate('/login'); }}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-semibold"
          >
            Login to Request
          </button>
        )}

        {canRequest && (
          <button
            onClick={handleRequestBooking}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-semibold"
          >
            Request to Join
          </button>
        )}

        {isPending && (
          <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-5 py-4">
            <span className="text-yellow-500 text-xl mt-0.5">⏳</span>
            <div>
              <p className="font-semibold text-yellow-700">Request Pending</p>
              <p className="text-sm text-yellow-600 mt-0.5">Your request has been sent. The mentor will approve or reject it soon.</p>
            </div>
          </div>
        )}

        {isApproved && (
          <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-xl px-5 py-4">
            <span className="text-green-500 text-xl mt-0.5">✅</span>
            <div>
              <p className="font-semibold text-green-700">You're Approved!</p>
              <p className="text-sm text-green-600 mt-0.5">The mentor approved your request. You can now join this session.</p>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-5 py-4">
            <span className="text-red-400 text-xl mt-0.5">❌</span>
            <div>
              <p className="font-semibold text-red-600">Request Rejected</p>
              <p className="text-sm text-red-500 mt-0.5">Unfortunately the mentor rejected your request for this session.</p>
            </div>
          </div>
        )}

        {isMentor && (
          <div className="flex items-start gap-3 bg-indigo-50 border border-indigo-200 rounded-xl px-5 py-4">
            <span className="text-indigo-500 text-xl mt-0.5">🎓</span>
            <div className="flex-1">
              <p className="font-semibold text-indigo-700">You are the mentor</p>
              <p className="text-sm text-indigo-500 mt-0.5 mb-3">Manage booking requests from your Dashboard.</p>
              <div className="flex gap-3 flex-wrap">
                {session.status === 'open' ? (
                  <button
                    onClick={handleMarkComplete}
                    disabled={completing}
                    className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
                  >
                    {completing ? 'Marking...' : '✓ Mark Session as Completed'}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-600 text-sm font-medium px-4 py-2 rounded-lg">
                    ✅ Session Completed
                  </span>
                )}
                <button
                  onClick={handleDelete}
                  className="bg-red-100 text-red-600 px-5 py-2 rounded-lg text-sm font-semibold hover:bg-red-200 transition"
                >
                  🗑 Delete Session
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live Chat — only for mentor and approved learners */}
      {user && (isApproved || isMentor) && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-semibold text-lg mb-4">Live Chat</h2>
          <div className="h-48 overflow-y-auto bg-gray-50 rounded-lg p-3 mb-3 space-y-2">
            {messages.length === 0 && (
              <p className="text-gray-400 text-sm text-center mt-10">No messages yet. Say hello!</p>
            )}
            {messages.map(function(m, i) {
              return (
                <div key={i} className="text-sm">
                  <span className="font-medium text-indigo-600">{m.sender}</span>
                  <span className="text-gray-400 text-xs ml-2">{m.time}</span>
                  <p className="text-gray-700">{m.text}</p>
                </div>
              );
            })}
          </div>
          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              value={msgInput}
              onChange={function(e) { setMsgInput(e.target.value); }}
              placeholder="Type a message..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
              Send
            </button>
          </form>
        </div>
      )}

      {/* Review Form — only for approved learners after session is completed */}
      {canReview && (
        <div className="bg-white rounded-2xl shadow-sm border border-indigo-100 p-6 mb-6">
          <h2 className="font-semibold text-lg mb-1">Rate this Session</h2>
          <p className="text-sm text-gray-500 mb-4">Share your experience to help others.</p>
          <form onSubmit={handleReview} className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-2">Your rating:</p>
              <StarRating onRate={setRatingScore} />
            </div>
            <textarea
              value={feedback}
              onChange={function(e) { setFeedback(e.target.value); }}
              placeholder="Write your review (optional)..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
              rows={3}
            />
            <button
              type="submit"
              disabled={!ratingScore}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 font-medium"
            >
              Submit Review
            </button>
          </form>
        </div>
      )}

      {/* Already reviewed message */}
      {user && !isMentor && isApproved && session.status === 'completed' && reviewSubmitted && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 mb-6">
          <p className="font-semibold text-green-700">✅ Review submitted!</p>
          <p className="text-sm text-green-600 mt-0.5">Thank you for your feedback.</p>
        </div>
      )}

      {/* Reviews Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-lg mb-4">
          Reviews {reviews.length > 0 && <span className="text-gray-400 font-normal text-sm">({reviews.length})</span>}
        </h2>
        {reviews.length === 0 ? (
          <p className="text-gray-400 text-sm">No reviews yet for this session.</p>
        ) : (
          <div className="space-y-4">
            {reviews.map(function(r) {
              return (
                <div key={r._id} className="border-b border-gray-100 pb-4 last:border-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                      {r.studentName.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-sm text-gray-800">{r.studentName}</span>
                    <span className="text-yellow-400 text-sm">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    <span className="text-xs text-gray-400 ml-auto">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  {r.feedback && <p className="text-gray-600 text-sm ml-9">{r.feedback}</p>}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
