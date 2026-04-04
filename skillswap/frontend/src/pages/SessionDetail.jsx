import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StarRating from '../components/StarRating';
import SessionResources from '../components/SessionResources';
import SessionAssignments from '../components/SessionAssignments';
import { io } from 'socket.io-client';

export default function SessionDetail() {
  var params = useParams();
  var id = params.id;
  var auth = useAuth();
  var user = auth.user;
  var navigate = useNavigate();
  var toast = useToast();

  var [session, setSession] = useState(null);
  var [reviews, setReviews] = useState([]);
  var [myBooking, setMyBooking] = useState(null);
  var [ratingScore, setRatingScore] = useState(0);
  var [feedback, setFeedback] = useState('');
  var [reviewSubmitted, setReviewSubmitted] = useState(false);
  var [messages, setMessages] = useState([]);
  var [onlineUsers, setOnlineUsers] = useState([]);
  var [msgInput, setMsgInput] = useState('');
  var [completing, setCompleting] = useState(false);
  var socketRef = useRef(null);
  var chatBottomRef = useRef(null);

  useEffect(function() {
    api.get('/sessions/' + id).then(function(res) { setSession(res.data); }).catch(function() {});
    api.get('/reviews/session/' + id).then(function(res) { setReviews(res.data); }).catch(function() {});
  }, [id]);

  useEffect(function() {
    if (!user) return;
    api.get('/bookings/my-requests')
      .then(function(res) {
        for (var i = 0; i < res.data.length; i++) {
          if (res.data[i].sessionId === id) { setMyBooking(res.data[i]); break; }
        }
      }).catch(function() {});
  }, [id, user]);

  // Load chat history + connect socket
  useEffect(function() {
    if (!user || !session) return;
    var isMentor = session.mentorId === user.id;
    var checkApproved = function() {
      return myBooking && myBooking.status === 'approved';
    };
    if (!isMentor && !checkApproved()) return;

    // Load history
    api.get('/messages/' + id)
      .then(function(res) { setMessages(res.data); })
      .catch(function() {});

    // Connect socket
    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('join_room', { roomId: id, userName: user.name });
    socketRef.current.on('receive_message', function(data) {
      setMessages(function(prev) { return prev.concat([data]); });
    });
    socketRef.current.on('online_users', function(users) {
      setOnlineUsers(users);
    });
    return function() {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [id, user, session, myBooking]);

  useEffect(function() {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  async function handleRequestBooking() {
    try {
      var res = await api.post('/bookings/request', { sessionId: id });
      setMyBooking(res.data.booking);
      toast.showToast('Booking request sent! Waiting for mentor approval.', 'success');
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : 'Request failed', 'error');
    }
  }

  async function handleReview(e) {
    e.preventDefault();
    try {
      await api.post('/reviews', { sessionId: id, rating: ratingScore, feedback: feedback });
      setReviewSubmitted(true);
      toast.showToast('Review submitted! Thank you.', 'success');
      var res = await api.get('/reviews/session/' + id);
      setReviews(res.data);
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : 'Review failed', 'error');
    }
  }

  async function handleMarkComplete() {
    setCompleting(true);
    try {
      await api.put('/sessions/' + id + '/complete');
      setSession(function(prev) { return Object.assign({}, prev, { status: 'completed' }); });
      toast.showToast('Session marked as completed! Learners have been notified.', 'success');
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : 'Failed', 'error');
    }
    setCompleting(false);
  }

  async function handleDelete() {
    if (!window.confirm('Delete this session? This cannot be undone.')) return;
    try {
      await api.delete('/sessions/' + id);
      toast.showToast('Session deleted.', 'success');
      navigate('/sessions');
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : 'Failed to delete', 'error');
    }
  }

  function sendMessage(e) {
    e.preventDefault();
    if (!msgInput.trim() || !socketRef.current) return;
    socketRef.current.emit('send_message', { roomId: id, sender: user.name, text: msgInput });
    setMsgInput('');
  }

  if (!session) return <div className="text-center py-20 text-gray-400">Loading...</div>;

  var isMentor = user && session.mentorId === user.id;
  var isApproved = myBooking && myBooking.status === 'approved';
  var isPending = myBooking && myBooking.status === 'pending';
  var isRejected = myBooking && myBooking.status === 'rejected';
  var canRequest = user && !isMentor && !myBooking && session.status === 'open';
  var canChat = user && (isApproved || isMentor);
  var canReview = user && !isMentor && isApproved && session.status === 'completed' && !reviewSubmitted;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">

      {/* Session Info */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-6">
        <div className="flex justify-between items-start mb-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">{session.category}</span>
          <span className={
            session.status === 'open' ? 'text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700' :
            session.status === 'completed' ? 'text-xs px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-600' :
            'text-xs px-2 py-0.5 rounded-full font-medium bg-yellow-100 text-yellow-700'}>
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

        {!user && (
          <button onClick={function() { navigate('/login'); }}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-semibold">
            Login to Request
          </button>
        )}
        {canRequest && (
          <button onClick={handleRequestBooking}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-semibold">
            Request to Join
          </button>
        )}
        {isPending && (
          <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-5 py-4">
            <span className="text-xl">⏳</span>
            <div>
              <p className="font-semibold text-yellow-700">Request Pending</p>
              <p className="text-sm text-yellow-600 mt-0.5">The mentor will approve or reject your request soon.</p>
            </div>
          </div>
        )}
        {isApproved && (
          <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-xl px-5 py-4">
            <span className="text-xl">✅</span>
            <div>
              <p className="font-semibold text-green-700">You're Approved!</p>
              <p className="text-sm text-green-600 mt-0.5">You can now join this session and use the live chat below.</p>
            </div>
          </div>
        )}
        {isRejected && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-5 py-4">
            <span className="text-xl">❌</span>
            <div>
              <p className="font-semibold text-red-600">Request Rejected</p>
              <p className="text-sm text-red-500 mt-0.5">The mentor rejected your request for this session.</p>
            </div>
          </div>
        )}
        {isMentor && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-5 py-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">🎓</span>
              <p className="font-semibold text-indigo-700">You are the mentor</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              {session.status === 'open' ? (
                <button onClick={handleMarkComplete} disabled={completing}
                  className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60">
                  {completing ? 'Marking...' : '✓ Mark as Completed'}
                </button>
              ) : (
                <span className="bg-gray-100 text-gray-600 text-sm font-medium px-4 py-2 rounded-lg">✅ Completed</span>
              )}
              <button onClick={function() { navigate('/sessions/' + id + '/edit'); }}
                className="bg-yellow-100 text-yellow-700 px-5 py-2 rounded-lg text-sm font-semibold hover:bg-yellow-200 transition">
                ✏️ Edit / Reschedule
              </button>
              <button onClick={handleDelete}
                className="bg-red-100 text-red-600 px-5 py-2 rounded-lg text-sm font-semibold hover:bg-red-200 transition">
                🗑 Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Chat */}
      {canChat && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg">Live Chat</h2>
            {onlineUsers.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-green-600">
                <span className="w-2 h-2 bg-green-500 rounded-full inline-block" />
                {onlineUsers.join(', ')} online
              </div>
            )}
          </div>
          <div className="h-56 overflow-y-auto bg-gray-50 rounded-xl p-3 mb-3 space-y-2">
            {messages.length === 0 && (
              <p className="text-gray-400 text-sm text-center mt-12">No messages yet. Say hello! 👋</p>
            )}
            {messages.map(function(m, i) {
              var isMe = user && m.sender === user.name;
              return (
                <div key={m._id || i} className={isMe ? 'flex justify-end' : 'flex justify-start'}>
                  <div className={isMe
                    ? 'bg-indigo-600 text-white text-sm px-3 py-2 rounded-2xl rounded-tr-sm max-w-xs'
                    : 'bg-white text-gray-700 text-sm px-3 py-2 rounded-2xl rounded-tl-sm max-w-xs shadow-sm border border-gray-100'}>
                    {!isMe && <p className="text-xs font-semibold text-indigo-500 mb-0.5">{m.sender}</p>}
                    <p>{m.text}</p>
                    <p className={isMe ? 'text-indigo-200 text-xs mt-0.5 text-right' : 'text-gray-400 text-xs mt-0.5'}>
                      {m.time || new Date(m.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={chatBottomRef} />
          </div>
          <form onSubmit={sendMessage} className="flex gap-2">
            <input value={msgInput} onChange={function(e) { setMsgInput(e.target.value); }}
              placeholder="Type a message..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">Send</button>
          </form>
        </div>
      )}

      {/* Review Form */}
      {canReview && (
        <div className="bg-white rounded-2xl shadow-sm border border-indigo-100 p-6 mb-6">
          <h2 className="font-semibold text-lg mb-1">Rate this Session</h2>
          <p className="text-sm text-gray-500 mb-4">Share your experience to help others.</p>
          <form onSubmit={handleReview} className="space-y-4">
            <StarRating onRate={setRatingScore} />
            <textarea value={feedback} onChange={function(e) { setFeedback(e.target.value); }}
              placeholder="Write your review (optional)..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
              rows={3} />
            <button type="submit" disabled={!ratingScore}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 font-medium">
              Submit Review
            </button>
          </form>
        </div>
      )}

      {user && !isMentor && isApproved && session.status === 'completed' && reviewSubmitted && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 mb-6">
          <p className="font-semibold text-green-700">✅ Review submitted! Thank you for your feedback.</p>
        </div>
      )}

      {/* Resources — visible to mentor and approved learners */}
      {(isMentor || isApproved) && (
        <SessionResources sessionId={id} isMentor={isMentor} />
      )}

      {/* Assignments — visible to mentor and approved learners */}
      {(isMentor || isApproved) && (
        <SessionAssignments sessionId={id} isMentor={isMentor} />
      )}

      {/* Reviews */}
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
