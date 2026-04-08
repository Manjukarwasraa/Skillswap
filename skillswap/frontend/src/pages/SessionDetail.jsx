import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import StarRating from "../components/StarRating";
import SessionResources from "../components/SessionResources";
import SessionAssignments from "../components/SessionAssignments";
import { io } from "socket.io-client";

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
  var [feedback, setFeedback] = useState("");
  var [reviewSubmitted, setReviewSubmitted] = useState(false);
  var [messages, setMessages] = useState([]);
  var [onlineUsers, setOnlineUsers] = useState([]);
  var [msgInput, setMsgInput] = useState("");
  var [togglingComplete, setTogglingComplete] = useState(false);
  var [meetingLinkInput, setMeetingLinkInput] = useState("");
  var [savingMeeting, setSavingMeeting] = useState(false);
  var [showMeetingForm, setShowMeetingForm] = useState(false);
  var socketRef = useRef(null);
  var chatBottomRef = useRef(null);

  useEffect(function() {
    api.get("/sessions/" + id)
      .then(function(res) { setSession(res.data); setMeetingLinkInput(res.data.meetingLink || ""); })
      .catch(function() {});
    api.get("/reviews/session/" + id)
      .then(function(res) { setReviews(res.data); })
      .catch(function() {});
  }, [id]);

  useEffect(function() {
    if (!user) return;
    api.get("/bookings/my-requests")
      .then(function(res) {
        for (var i = 0; i < res.data.length; i++) {
          if (res.data[i].sessionId && res.data[i].sessionId.toString() === id.toString()) {
            setMyBooking(res.data[i]); break;
          }
        }
      }).catch(function() {});
  }, [id, user]);

  useEffect(function() {
    if (!user || !session) return;
    var userId = user.id || (user._id && user._id.toString());
    var isMentor = !!(userId && session.mentorId && session.mentorId.toString() === userId.toString());
    var isApproved = myBooking && myBooking.status === "approved";
    if (!isMentor && !isApproved) return;
    api.get("/messages/" + id).then(function(res) { setMessages(res.data); }).catch(function() {});
    socketRef.current = io("http://localhost:5000");
    socketRef.current.emit("join_room", { roomId: id, userName: user.name });
    socketRef.current.on("receive_message", function(data) { setMessages(function(prev) { return prev.concat([data]); }); });
    socketRef.current.on("online_users", function(users) { setOnlineUsers(users); });
    return function() { if (socketRef.current) socketRef.current.disconnect(); };
  }, [id, user, session, myBooking]);

  useEffect(function() {
    if (chatBottomRef.current) chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleRequestBooking() {
    try {
      var res = await api.post("/bookings/request", { sessionId: id });
      setMyBooking(res.data.booking);
      toast.showToast("Booking request sent! Waiting for mentor approval.", "success");
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : "Request failed", "error");
    }
  }

  async function handleReview(e) {
    e.preventDefault();
    try {
      await api.post("/reviews", { sessionId: id, rating: ratingScore, feedback: feedback });
      setReviewSubmitted(true);
      toast.showToast("Review submitted! Thank you.", "success");
      var res = await api.get("/reviews/session/" + id);
      setReviews(res.data);
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : "Review failed", "error");
    }
  }

  async function handleToggleComplete() {
    setTogglingComplete(true);
    try {
      var res = await api.put("/sessions/" + id + "/toggle-complete");
      setSession(res.data.session);
      setMeetingLinkInput(res.data.session.meetingLink || "");
      setShowMeetingForm(false);
      toast.showToast(res.data.message, "success");
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : "Failed", "error");
    }
    setTogglingComplete(false);
  }

  async function handleDelete() {
    if (!window.confirm("Delete this session? This cannot be undone.")) return;
    try {
      await api.delete("/sessions/" + id);
      toast.showToast("Session deleted.", "success");
      navigate("/sessions");
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : "Failed to delete", "error");
    }
  }

  async function handleSaveMeetingLink(e) {
    e.preventDefault();
    var link = meetingLinkInput.trim();
    if (link && !link.startsWith("http")) {
      toast.showToast("Please enter a valid URL starting with http:// or https://", "error");
      return;
    }
    setSavingMeeting(true);
    try {
      var res = await api.put("/sessions/" + id + "/meeting-link", { meetingLink: link });
      setSession(res.data.session);
      setShowMeetingForm(false);
      toast.showToast(link ? "Meeting link saved! Learners have been notified." : "Meeting link removed.", "success");
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : "Failed to save meeting link", "error");
    }
    setSavingMeeting(false);
  }

  function sendMessage(e) {
    e.preventDefault();
    if (!msgInput.trim() || !socketRef.current) return;
    socketRef.current.emit("send_message", { roomId: id, sender: user.name, text: msgInput });
    setMsgInput("");
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center py-20 gap-3 text-gray-400">
        <svg className="animate-spin w-6 h-6" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        <span>Loading session...</span>
      </div>
    );
  }

  var userId = user ? (user.id || (user._id && user._id.toString())) : null;
  var isMentor = !!(userId && session.mentorId && session.mentorId.toString() === userId.toString());
  var isApproved = myBooking && myBooking.status === "approved";
  var isPending = myBooking && myBooking.status === "pending";
  var isRejected = myBooking && myBooking.status === "rejected";
  var isCompleted = !!session.isCompleted;
  var canRequest = user && !isMentor && !myBooking && !isCompleted;
  var canChat = user && (isApproved || isMentor);
  var canReview = user && !isMentor && isApproved && isCompleted && !reviewSubmitted;
  var hasMeetingLink = session.meetingLink && session.meetingLink.trim() !== "";

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-6">
        <div className="flex justify-between items-start mb-4 flex-wrap gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500 bg-indigo-50 px-2.5 py-1 rounded-full">
            {session.category}
          </span>
          <span className={isCompleted
            ? "text-xs px-2.5 py-1 rounded-full font-medium bg-gray-100 text-gray-600"
            : "text-xs px-2.5 py-1 rounded-full font-medium bg-green-100 text-green-700"}>
            {isCompleted ? "✅ Completed" : "🟢 Open"}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{session.title}</h1>
        <p className="text-gray-600 mb-6 leading-relaxed">{session.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm text-gray-500 mb-6 p-4 bg-gray-50 rounded-xl">
          <div>
            <p className="font-medium text-gray-700 text-xs uppercase tracking-wide mb-1">Mentor</p>
            <p className="font-semibold text-gray-800">{session.mentorName}</p>
          </div>
          <div>
            <p className="font-medium text-gray-700 text-xs uppercase tracking-wide mb-1">Date & Time</p>
            <p className="font-semibold text-gray-800">{new Date(session.date).toLocaleString()}</p>
          </div>
          <div>
            <p className="font-medium text-gray-700 text-xs uppercase tracking-wide mb-1">Spots</p>
            <p className="font-semibold text-gray-800">
              {session.participants.length} / {session.maxParticipants}
              {session.participants.length >= session.maxParticipants && (
                <span className="ml-1 text-xs text-red-500">(Full)</span>
              )}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {!user && (
            <button onClick={function() { navigate("/login"); }}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-semibold">
              Login to Request
            </button>
          )}

          {canRequest && (
            <button onClick={handleRequestBooking}
              disabled={session.participants.length >= session.maxParticipants}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed">
              {session.participants.length >= session.maxParticipants ? "Session Full" : "Request to Join"}
            </button>
          )}

          {isPending && (
            <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-5 py-4">
              <span className="text-xl shrink-0">⏳</span>
              <div>
                <p className="font-semibold text-yellow-700">Request Pending</p>
                <p className="text-sm text-yellow-600 mt-0.5">The mentor will approve or reject your request soon.</p>
              </div>
            </div>
          )}

          {isApproved && (
            <div className="space-y-3">
              <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-xl px-5 py-4">
                <span className="text-xl shrink-0">✅</span>
                <div className="flex-1">
                  <p className="font-semibold text-green-700">You are Approved!</p>
                  <p className="text-sm text-green-600 mt-0.5">You can access resources, assignments, and live chat.</p>
                </div>
              </div>

              {/* Join Meeting — only when NOT completed and link exists */}
              {!isCompleted && hasMeetingLink && (
                <a href={session.meetingLink} target="_blank" rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full sm:w-auto bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition font-semibold text-sm shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  �� Join Meeting
                </a>
              )}

              {/* Meeting closed label when completed */}
              {isCompleted && hasMeetingLink && (
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                  <span className="text-gray-400 text-lg">🎥</span>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Meeting Closed</p>
                    <p className="text-xs text-gray-400">This session has been completed.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {isRejected && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-5 py-4">
              <span className="text-xl shrink-0">❌</span>
              <div>
                <p className="font-semibold text-red-600">Request Rejected</p>
                <p className="text-sm text-red-500 mt-0.5">The mentor rejected your request for this session.</p>
              </div>
            </div>
          )}

          {/* ── Mentor Controls ─────────────────────────────────────────── */}
          {isMentor && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-5 py-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">🎓</span>
                <p className="font-semibold text-indigo-700">Mentor Controls</p>
              </div>

              <div className="flex gap-2 flex-wrap mb-4">
                {/* Toggle completion button */}
                <button onClick={handleToggleComplete} disabled={togglingComplete}
                  className={(!isCompleted
                    ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                    : "bg-amber-500 hover:bg-amber-600 text-white")
                    + " px-4 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-60 flex items-center gap-1.5"}>
                  {togglingComplete ? (
                    <React.Fragment>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Updating...
                    </React.Fragment>
                  ) : !isCompleted ? "✓ Mark as Completed" : "↩ Mark as Not Completed"}
                </button>

                <button onClick={function() { navigate("/sessions/" + id + "/edit"); }}
                  className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-yellow-200 transition">
                  ✏️ Edit / Reschedule
                </button>
                <button onClick={handleDelete}
                  className="bg-red-100 text-red-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-200 transition">
                  🗑 Delete
                </button>
              </div>

              {/* ── Meeting Link section ──────────────────────────────── */}
              <div className="border-t border-indigo-200 pt-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🎥</span>
                    <p className="text-sm font-semibold text-indigo-700">Meeting Link</p>
                  </div>

                  {/* Only show edit button when NOT completed */}
                  {!isCompleted && (
                    <button
                      onClick={function() { setShowMeetingForm(!showMeetingForm); setMeetingLinkInput(session.meetingLink || ""); }}
                      className="text-xs text-indigo-600 hover:underline font-medium">
                      {showMeetingForm ? "Cancel" : hasMeetingLink ? "Edit Link" : "+ Add Meeting Link"}
                    </button>
                  )}
                </div>

                {/* Completed — block meeting creation */}
                {isCompleted && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    <span className="text-red-400">🚫</span>
                    <p className="text-xs text-red-600 font-medium">
                      Meeting creation is blocked. Mark session as "Not Completed" or reschedule to re-enable.
                    </p>
                  </div>
                )}

                {/* Not completed — show current link or form */}
                {!isCompleted && hasMeetingLink && !showMeetingForm && (
                  <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-indigo-200">
                    <span className="text-green-500 text-sm">✓</span>
                    <p className="text-xs text-gray-600 truncate flex-1">{session.meetingLink}</p>
                    <a href={session.meetingLink} target="_blank" rel="noreferrer"
                      className="text-xs text-indigo-600 hover:underline shrink-0 font-medium">Test ↗</a>
                  </div>
                )}

                {!isCompleted && !hasMeetingLink && !showMeetingForm && (
                  <p className="text-xs text-gray-500">
                    No meeting link yet. Add a Zoom, Google Meet, or Teams link so learners can join online.
                  </p>
                )}

                {!isCompleted && showMeetingForm && (
                  <form onSubmit={handleSaveMeetingLink} className="space-y-2">
                    <div className="flex gap-2 flex-wrap">
                      <a href="https://zoom.us/meeting/schedule" target="_blank" rel="noreferrer"
                        className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1.5 rounded-lg hover:bg-blue-200 transition font-medium">
                        📹 Create Zoom
                      </a>
                      <a href="https://meet.google.com/new" target="_blank" rel="noreferrer"
                        className="text-xs bg-green-100 text-green-700 px-2.5 py-1.5 rounded-lg hover:bg-green-200 transition font-medium">
                        📹 Google Meet
                      </a>
                      <a href="https://teams.microsoft.com/l/meeting/new" target="_blank" rel="noreferrer"
                        className="text-xs bg-purple-100 text-purple-700 px-2.5 py-1.5 rounded-lg hover:bg-purple-200 transition font-medium">
                        📹 MS Teams
                      </a>
                    </div>
                    <p className="text-xs text-gray-400">↑ Create a meeting, then paste the link below</p>
                    <div className="flex gap-2">
                      <input type="url" placeholder="https://zoom.us/j/... or meet.google.com/..."
                        value={meetingLinkInput}
                        onChange={function(e) { setMeetingLinkInput(e.target.value); }}
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                      <button type="submit" disabled={savingMeeting}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60 whitespace-nowrap">
                        {savingMeeting ? "Saving..." : "Save"}
                      </button>
                    </div>
                    {hasMeetingLink && (
                      <button type="button" onClick={function() { setMeetingLinkInput(""); }}
                        className="text-xs text-red-500 hover:underline">
                        Remove meeting link
                      </button>
                    )}
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Chat */}
      {canChat && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg">Live Chat</h2>
            {onlineUsers.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                {onlineUsers.length} online
              </div>
            )}
          </div>
          <div className="h-56 overflow-y-auto bg-gray-50 rounded-xl p-3 mb-3 space-y-2">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <p className="text-2xl mb-1">💬</p>
                <p className="text-sm">No messages yet. Say hello! 👋</p>
              </div>
            )}
            {messages.map(function(m, i) {
              var isMe = user && m.sender === user.name;
              return (
                <div key={m._id || i} className={isMe ? "flex justify-end" : "flex justify-start"}>
                  <div className={isMe
                    ? "bg-indigo-600 text-white text-sm px-3 py-2 rounded-2xl rounded-tr-sm max-w-xs"
                    : "bg-white text-gray-700 text-sm px-3 py-2 rounded-2xl rounded-tl-sm max-w-xs shadow-sm border border-gray-100"}>
                    {!isMe && <p className="text-xs font-semibold text-indigo-500 mb-0.5">{m.sender}</p>}
                    <p>{m.text}</p>
                    <p className={isMe ? "text-indigo-200 text-xs mt-0.5 text-right" : "text-gray-400 text-xs mt-0.5"}>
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
            <button type="submit" disabled={!msgInput.trim()}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition disabled:opacity-50">
              Send
            </button>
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

      {user && !isMentor && isApproved && isCompleted && reviewSubmitted && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 mb-6">
          <p className="font-semibold text-green-700">✅ Review submitted! Thank you for your feedback.</p>
        </div>
      )}

      {(isMentor || isApproved) && <SessionResources sessionId={id} isMentor={isMentor} />}
      {(isMentor || isApproved) && <SessionAssignments sessionId={id} isMentor={isMentor} />}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-lg mb-4">
          Reviews {reviews.length > 0 && <span className="text-gray-400 font-normal text-sm ml-1.5">({reviews.length})</span>}
        </h2>
        {reviews.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-2xl mb-1">⭐</p>
            <p className="text-gray-400 text-sm">No reviews yet for this session.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map(function(r) {
              return (
                <div key={r._id} className="border-b border-gray-100 pb-4 last:border-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs shrink-0">
                      {r.studentName.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-sm text-gray-800">{r.studentName}</span>
                    <span className="text-yellow-400 text-sm">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                    <span className="text-xs text-gray-400 ml-auto">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  {r.feedback && <p className="text-gray-600 text-sm ml-9 leading-relaxed">{r.feedback}</p>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
