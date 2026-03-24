import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import SessionCard from "../components/SessionCard";

const SKILLS = ["Python", "JavaScript", "Public Speaking", "Excel", "Design", "Marketing", "Data Science", "Writing"];

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const [hosted, setHosted] = useState([]);
  const [joined, setJoined] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [tab, setTab] = useState("hosted");
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState({ name: "", skillsOffered: [], skillsWanted: [] });
  const [saving, setSaving] = useState(false);

  useEffect(function() {
    api.get("/sessions/user/hosted").then(function(res) { setHosted(res.data); }).catch(function() {});
    api.get("/sessions/user/joined").then(function(res) { setJoined(res.data); }).catch(function() {});
    api.get("/bookings/my-requests").then(function(res) { setMyRequests(res.data); }).catch(function() {});
    api.get("/bookings/mentor-requests").then(function(res) { setPendingRequests(res.data); }).catch(function() {});
  }, []);

  useEffect(function() {
    if (user) {
      setProfile({ name: user.name || "", skillsOffered: user.skillsOffered || [], skillsWanted: user.skillsWanted || [] });
    }
  }, [user]);

  function toggleSkill(field, skill) {
    setProfile(function(prev) {
      var list = prev[field];
      if (list.includes(skill)) {
        return Object.assign({}, prev, { [field]: list.filter(function(s) { return s !== skill; }) });
      }
      return Object.assign({}, prev, { [field]: list.concat([skill]) });
    });
  }

  async function handleProfileSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      var res = await api.put("/auth/me", profile);
      updateUser(res.data);
      setEditMode(false);
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  }

  async function handleApprove(bookingId) {
    try {
      await api.put("/bookings/" + bookingId + "/approve");
      setPendingRequests(function(prev) { return prev.filter(function(b) { return b._id !== bookingId; }); });
    } catch (err) { console.error(err); }
  }

  async function handleReject(bookingId) {
    try {
      await api.put("/bookings/" + bookingId + "/reject");
      setPendingRequests(function(prev) { return prev.filter(function(b) { return b._id !== bookingId; }); });
    } catch (err) { console.error(err); }
  }

  async function handleMarkComplete(sessionId) {
    try {
      await api.put("/sessions/" + sessionId + "/complete");
      setHosted(function(prev) {
        return prev.map(function(s) { return s._id === sessionId ? Object.assign({}, s, { status: "completed" }) : s; });
      });
    } catch (err) { console.error(err); }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user && user.name}</p>
        </div>
        <Link to="/create-session" className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition font-semibold">
          + Host Session
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-lg">Profile</h2>
          <button onClick={function() { setEditMode(!editMode); }} className="text-indigo-600 text-sm hover:underline">
            {editMode ? "Cancel" : "Edit"}
          </button>
        </div>
        {editMode ? (
          <form onSubmit={handleProfileSave} className="space-y-4">
            <input className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              placeholder="Name" value={profile.name}
              onChange={function(e) { setProfile(Object.assign({}, profile, { name: e.target.value })); }} />
            <div>
              <p className="text-sm text-gray-600 mb-2">Skills I can teach:</p>
              <div className="flex flex-wrap gap-2">
                {SKILLS.map(function(s) {
                  return (
                    <button key={s} type="button" onClick={function() { toggleSkill("skillsOffered", s); }}
                      className={profile.skillsOffered.includes(s) ? "px-3 py-1 rounded-full text-sm bg-indigo-600 text-white border border-indigo-600" : "px-3 py-1 rounded-full text-sm border border-gray-300 text-gray-600"}>
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-2">Skills I want to learn:</p>
              <div className="flex flex-wrap gap-2">
                {SKILLS.map(function(s) {
                  return (
                    <button key={s} type="button" onClick={function() { toggleSkill("skillsWanted", s); }}
                      className={profile.skillsWanted.includes(s) ? "px-3 py-1 rounded-full text-sm bg-purple-600 text-white border border-purple-600" : "px-3 py-1 rounded-full text-sm border border-gray-300 text-gray-600"}>
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
            <button type="submit" disabled={saving} className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-60">
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        ) : (
          <div className="space-y-2 text-gray-600">
            <p><span className="font-medium text-gray-800">Name:</span> {user && user.name}</p>
            <p><span className="font-medium text-gray-800">Email:</span> {user && user.email}</p>
            {user && user.skillsOffered && user.skillsOffered.length > 0 && (
              <div>
                <span className="font-medium text-gray-800 text-sm">Teaching: </span>
                {user.skillsOffered.map(function(s) { return <span key={s} className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full mr-1">{s}</span>; })}
              </div>
            )}
            {user && user.skillsWanted && user.skillsWanted.length > 0 && (
              <div>
                <span className="font-medium text-gray-800 text-sm">Learning: </span>
                {user.skillsWanted.map(function(s) { return <span key={s} className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded-full mr-1">{s}</span>; })}
              </div>
            )}
          </div>
        )}
      </div>

      {pendingRequests.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-yellow-200 p-6 mb-8">
          <h2 className="font-semibold text-lg mb-4 text-yellow-700">Pending Join Requests ({pendingRequests.length})</h2>
          <div className="space-y-3">
            {pendingRequests.map(function(b) {
              return (
                <div key={b._id} className="flex items-center justify-between bg-yellow-50 rounded-lg px-4 py-3">
                  <div>
                    <p className="font-medium text-gray-800">{b.learnerName}</p>
                    <p className="text-sm text-gray-500">wants to join: {b.sessionTitle}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={function() { handleApprove(b._id); }} className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-green-700 transition">Approve</button>
                    <button onClick={function() { handleReject(b._id); }} className="bg-red-500 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-red-600 transition">Reject</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex gap-3 mb-6">
        <button onClick={function() { setTab("hosted"); }} className={tab === "hosted" ? "px-5 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white" : "px-5 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-600"}>Hosted ({hosted.length})</button>
        <button onClick={function() { setTab("joined"); }} className={tab === "joined" ? "px-5 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white" : "px-5 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-600"}>Joined ({joined.length})</button>
        <button onClick={function() { setTab("requests"); }} className={tab === "requests" ? "px-5 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white" : "px-5 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-600"}>My Requests ({myRequests.length})</button>
      </div>

      {tab === "hosted" && (
        <div>
          {hosted.length === 0 ? (
            <p className="text-gray-400 text-center py-12">You have not hosted any sessions yet.</p>
          ) : (
            <div className="space-y-4">
              {hosted.map(function(s) {
                return (
                  <div key={s._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center justify-between">
                    <div>
                      <Link to={"/sessions/" + s._id} className="font-semibold text-gray-800 hover:text-indigo-600">{s.title}</Link>
                      <p className="text-sm text-gray-500">{s.category} · {new Date(s.date).toLocaleDateString()} · {s.participants.length}/{s.maxParticipants} joined</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={s.status === "open" ? "text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700" : "text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600"}>{s.status}</span>
                      {s.status === "open" && (
                        <button onClick={function() { handleMarkComplete(s._id); }} className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-lg hover:bg-indigo-200 transition">Mark Complete</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "joined" && (
        <div>
          {joined.length === 0 ? (
            <p className="text-gray-400 text-center py-12">You have not joined any sessions yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {joined.map(function(s) { return <SessionCard key={s._id} session={s} />; })}
            </div>
          )}
        </div>
      )}

      {tab === "requests" && (
        <div>
          {myRequests.length === 0 ? (
            <p className="text-gray-400 text-center py-12">You have not made any booking requests yet.</p>
          ) : (
            <div className="space-y-3">
              {myRequests.map(function(b) {
                return (
                  <div key={b._id} className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{b.sessionTitle}</p>
                      <p className="text-sm text-gray-500">Mentor: {b.mentorName}</p>
                    </div>
                    <span className={b.status === "approved" ? "text-xs px-3 py-1 rounded-full bg-green-100 text-green-700 font-medium" : b.status === "rejected" ? "text-xs px-3 py-1 rounded-full bg-red-100 text-red-600 font-medium" : "text-xs px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 font-medium"}>{b.status}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
