import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

var BASE_URL = 'http://localhost:5000';

function getFileUrl(url) {
  if (!url) return '#';
  if (url.startsWith('http')) return url;
  return BASE_URL + url;
}

function fileIcon(fileType) {
  if (!fileType) return '📎';
  if (fileType === '.pdf') return '📄';
  if (fileType === '.ppt' || fileType === '.pptx') return '📊';
  if (fileType === '.doc' || fileType === '.docx') return '📝';
  return '📎';
}

function DeadlineCountdown({ deadline }) {
  var diff = new Date(deadline) - new Date();
  if (diff <= 0) return <span className="text-xs font-medium text-red-500">⏰ Deadline passed</span>;
  var days = Math.floor(diff / 86400000);
  var hours = Math.floor((diff % 86400000) / 3600000);
  var color = days < 1 ? 'text-red-500' : days < 3 ? 'text-yellow-600' : 'text-green-600';
  return (
    <span className={'text-xs font-medium ' + color}>
      ⏰ {days > 0 ? days + 'd ' : ''}{hours}h left
    </span>
  );
}

// ── Spinner helper ────────────────────────────────────────────────────────────
function Spinner({ size }) {
  var s = size || 'w-4 h-4';
  return (
    <svg className={'animate-spin ' + s} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

export default function SessionAssignments({ sessionId, isMentor }) {
  var toast = useToast();

  // ── shared state ────────────────────────────────────────────────────────────
  var [assignments, setAssignments] = useState([]);
  var [loading, setLoading] = useState(true);

  // ── mentor: upload form ─────────────────────────────────────────────────────
  var [showUploadForm, setShowUploadForm] = useState(false);
  var [uploadForm, setUploadForm] = useState({ title: '', deadline: '' });
  var [uploadFile, setUploadFile] = useState(null);
  var [uploading, setUploading] = useState(false);
  var [uploadProgress, setUploadProgress] = useState(0);
  var uploadFileRef = useRef(null);

  // ── mentor: view submissions modal ──────────────────────────────────────────
  var [viewSubmissions, setViewSubmissions] = useState(null); // assignmentId
  var [submissions, setSubmissions] = useState([]);
  var [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // ── learner: per-assignment submission files ────────────────────────────────
  var [submitFiles, setSubmitFiles] = useState({});   // { [assignmentId]: File }
  var [submitting, setSubmitting] = useState('');     // assignmentId being submitted
  var submitFileRefs = useRef({});

  // ── load ────────────────────────────────────────────────────────────────────
  useEffect(function() { loadAssignments(); }, [sessionId]);

  function loadAssignments() {
    setLoading(true);
    api.get('/assignments/' + sessionId)
      .then(function(res) { setAssignments(res.data); setLoading(false); })
      .catch(function() { setLoading(false); });
  }

  // ── mentor: upload assignment ───────────────────────────────────────────────
  async function handleUploadAssignment(e) {
    e.preventDefault();
    if (!uploadForm.title.trim()) { toast.showToast('Please enter an assignment title', 'error'); return; }
    if (!uploadForm.deadline)     { toast.showToast('Please set a deadline', 'error'); return; }
    if (!uploadFile)              { toast.showToast('Please select a file (PDF, DOC, DOCX, PPT, PPTX)', 'error'); return; }

    setUploading(true);
    setUploadProgress(0);
    try {
      var fd = new FormData();
      fd.append('sessionId', sessionId);
      fd.append('title', uploadForm.title.trim());
      fd.append('deadline', uploadForm.deadline);
      fd.append('file', uploadFile);

      await api.post('/assignments/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: function(ev) {
          setUploadProgress(Math.round((ev.loaded * 100) / ev.total));
        }
      });

      toast.showToast('Assignment uploaded successfully!', 'success');
      setUploadForm({ title: '', deadline: '' });
      setUploadFile(null);
      if (uploadFileRef.current) uploadFileRef.current.value = '';
      setShowUploadForm(false);
      loadAssignments();
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : 'Upload failed', 'error');
    }
    setUploading(false);
    setUploadProgress(0);
  }

  // ── mentor: delete assignment ───────────────────────────────────────────────
  async function handleDelete(id) {
    if (!window.confirm('Delete this assignment? This cannot be undone.')) return;
    try {
      await api.delete('/assignments/' + id);
      setAssignments(function(prev) { return prev.filter(function(a) { return a._id !== id; }); });
      toast.showToast('Assignment deleted.', 'success');
    } catch (err) {
      toast.showToast('Failed to delete assignment', 'error');
    }
  }

  // ── mentor: view submissions ────────────────────────────────────────────────
  async function handleViewSubmissions(assignmentId) {
    setViewSubmissions(assignmentId);
    setLoadingSubmissions(true);
    try {
      var res = await api.get('/assignments/' + assignmentId + '/submissions');
      setSubmissions(res.data);
    } catch (err) {
      toast.showToast('Failed to load submissions', 'error');
      setViewSubmissions(null);
    }
    setLoadingSubmissions(false);
  }

  // ── learner: submit work ────────────────────────────────────────────────────
  async function handleSubmit(assignmentId) {
    var file = submitFiles[assignmentId];
    if (!file) { toast.showToast('Please choose a file to submit', 'error'); return; }
    setSubmitting(assignmentId);
    try {
      var fd = new FormData();
      fd.append('file', file);
      await api.post('/assignments/' + assignmentId + '/submit', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.showToast('Submission uploaded successfully!', 'success');
      var nf = Object.assign({}, submitFiles);
      delete nf[assignmentId];
      setSubmitFiles(nf);
      if (submitFileRefs.current[assignmentId]) submitFileRefs.current[assignmentId].value = '';
      loadAssignments();
    } catch (err) {
      toast.showToast(err.response && err.response.data ? err.response.data.message : 'Submission failed', 'error');
    }
    setSubmitting('');
  }

  // ── render ──────────────────────────────────────────────────────────────────
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-lg">Assignments</h2>
          {assignments.length > 0 && (
            <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-medium">
              {assignments.length}
            </span>
          )}
        </div>

        {/* Mentor: Upload Assignment button */}
        {isMentor && (
          <button
            onClick={function() {
              setShowUploadForm(!showUploadForm);
              setUploadFile(null);
              setUploadForm({ title: '', deadline: '' });
              if (uploadFileRef.current) uploadFileRef.current.value = '';
            }}
            className="flex items-center gap-1.5 text-sm bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition font-medium">
            {showUploadForm ? '✕ Cancel' : '📤 Upload Assignment'}
          </button>
        )}
      </div>

      {/* ── Mentor upload form ─────────────────────────────────────────────── */}
      {isMentor && showUploadForm && (
        <form
          onSubmit={handleUploadAssignment}
          className="bg-indigo-50 border border-indigo-200 rounded-xl p-5 mb-5 space-y-4">

          <p className="text-sm font-semibold text-indigo-700">New Assignment</p>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Assignment Title *</label>
            <input
              required
              placeholder="e.g. Week 2 – Data Structures Exercise"
              value={uploadForm.title}
              onChange={function(e) { setUploadForm(Object.assign({}, uploadForm, { title: e.target.value })); }}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
            />
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Submission Deadline *</label>
            <input
              required
              type="datetime-local"
              value={uploadForm.deadline}
              onChange={function(e) { setUploadForm(Object.assign({}, uploadForm, { deadline: e.target.value })); }}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
            />
          </div>

          {/* File picker */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Assignment File * (PDF, DOC, DOCX, PPT, PPTX · max 20 MB)</label>
            {/* Hidden real input */}
            <input
              ref={uploadFileRef}
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              style={{ display: 'none' }}
              onChange={function(e) { setUploadFile(e.target.files[0] || null); }}
            />
            {/* Styled trigger button */}
            <button
              type="button"
              onClick={function() { uploadFileRef.current && uploadFileRef.current.click(); }}
              className="flex items-center gap-2 border-2 border-dashed border-indigo-300 rounded-xl px-4 py-3 w-full hover:border-indigo-500 hover:bg-indigo-50 transition text-sm text-indigo-600 font-medium">
              <span className="text-xl">📁</span>
              {uploadFile ? uploadFile.name : 'Click to choose file from your computer'}
            </button>
            {uploadFile && (
              <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1">
                <span>✓</span>
                {uploadFile.name}
                <span className="text-gray-400 ml-1">({(uploadFile.size / 1024 / 1024).toFixed(2)} MB)</span>
              </p>
            )}
          </div>

          {/* Progress bar */}
          {uploading && uploadProgress > 0 && uploadProgress < 100 && (
            <div>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Uploading...</span><span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div className="bg-indigo-600 h-1.5 rounded-full transition-all" style={{ width: uploadProgress + '%' }} />
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60 flex items-center justify-center gap-2">
            {uploading ? <React.Fragment><Spinner />Uploading...</React.Fragment> : '📤 Upload Assignment'}
          </button>
        </form>
      )}

      {/* ── Submissions modal ──────────────────────────────────────────────── */}
      {viewSubmissions && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-4 shrink-0">
              <div>
                <h3 className="font-semibold text-lg">Learner Submissions</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  {submissions.length} submission{submissions.length !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={function() { setViewSubmissions(null); setSubmissions([]); }}
                className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition text-xl">
                ✕
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              {loadingSubmissions ? (
                <div className="flex items-center justify-center py-10 gap-2 text-gray-400">
                  <Spinner size="w-5 h-5" /><span className="text-sm">Loading...</span>
                </div>
              ) : submissions.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-3xl mb-2">📭</p>
                  <p className="text-gray-400 text-sm">No submissions yet.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {submissions.map(function(s) {
                    return (
                      <div key={s._id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm shrink-0">
                            {s.learnerName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-800">{s.learnerName}</p>
                            <p className="text-xs text-gray-400 truncate">
                              {s.fileName || 'submission file'} · {new Date(s.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <a
                          href={getFileUrl(s.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-200 transition font-medium whitespace-nowrap ml-3 shrink-0">
                          ⬇ Download
                        </a>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Assignment list ────────────────────────────────────────────────── */}
      {loading ? (
        <div className="flex items-center justify-center py-10 gap-2 text-gray-400">
          <Spinner size="w-5 h-5" /><span className="text-sm">Loading assignments...</span>
        </div>
      ) : assignments.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-4xl mb-2">📋</p>
          <p className="text-gray-400 text-sm">
            {isMentor ? 'No assignments yet. Upload one for your learners.' : 'No assignments posted yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map(function(a) {
            var isPastDeadline = new Date(a.deadline) < new Date();

            return (
              <div key={a._id} className="border border-gray-100 rounded-xl p-4 hover:border-indigo-200 transition">

                {/* Top row: icon + title + delete */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="text-2xl shrink-0 mt-0.5">{fileIcon(a.fileType)}</span>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800 leading-snug">{a.title}</p>
                      {a.fileName && (
                        <p className="text-xs text-gray-400 mt-0.5 truncate">{a.fileName}</p>
                      )}
                    </div>
                  </div>
                  {isMentor && (
                    <button
                      onClick={function() { handleDelete(a._id); }}
                      className="text-xs bg-red-100 text-red-600 px-2.5 py-1 rounded-lg hover:bg-red-200 transition shrink-0">
                      Delete
                    </button>
                  )}
                </div>

                {/* Deadline row */}
                <div className="flex items-center gap-3 mb-3">
                  <DeadlineCountdown deadline={a.deadline} />
                  <span className="text-xs text-gray-400">
                    Due: {new Date(a.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                {/* Action row */}
                <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-gray-50">

                  {/* Download assignment file */}
                  {a.fileUrl && (
                    <a
                      href={getFileUrl(a.fileUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-xs bg-gray-100 text-gray-700 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition font-medium">
                      ⬇ Download Assignment
                    </a>
                  )}

                  {/* Mentor: view submissions */}
                  {isMentor && (
                    <button
                      onClick={function() { handleViewSubmissions(a._id); }}
                      className="flex items-center gap-1.5 text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition font-medium">
                      📊 Submissions ({a.submissionCount || 0})
                    </button>
                  )}

                  {/* Learner: already submitted */}
                  {!isMentor && a.submitted && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-green-600 font-medium bg-green-50 px-2.5 py-1 rounded-lg">
                        ✅ Submitted
                      </span>
                      {a.submissionUrl && (
                        <a
                          href={getFileUrl(a.submissionUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-indigo-600 hover:underline">
                          View my file
                        </a>
                      )}
                    </div>
                  )}

                  {/* Learner: submit work */}
                  {!isMentor && !a.submitted && (
                    <div className="flex flex-col gap-1.5">
                      {/* Hidden file input */}
                      <input
                        ref={function(el) { submitFileRefs.current[a._id] = el; }}
                        type="file"
                        accept=".pdf,.doc,.docx,.txt,.zip"
                        disabled={isPastDeadline}
                        style={{ display: 'none' }}
                        onChange={function(e) {
                          var nf = Object.assign({}, submitFiles);
                          nf[a._id] = e.target.files[0] || null;
                          setSubmitFiles(nf);
                        }}
                      />
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Choose file button */}
                        <button
                          type="button"
                          disabled={isPastDeadline}
                          onClick={function() {
                            submitFileRefs.current[a._id] && submitFileRefs.current[a._id].click();
                          }}
                          className="flex items-center gap-1.5 text-xs bg-gray-100 text-gray-700 border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                          📁 Choose File
                        </button>
                        {/* Upload submission button */}
                        <button
                          onClick={function() { handleSubmit(a._id); }}
                          disabled={submitting === a._id || isPastDeadline || !submitFiles[a._id]}
                          title={
                            isPastDeadline ? 'Deadline has passed'
                            : !submitFiles[a._id] ? 'Choose a file first'
                            : 'Upload your submission'
                          }
                          className="flex items-center gap-1.5 text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium">
                          {submitting === a._id
                            ? <React.Fragment><Spinner size="w-3 h-3" />Uploading...</React.Fragment>
                            : isPastDeadline ? '⛔ Closed'
                            : '📤 Upload Submission'}
                        </button>
                      </div>
                      {/* Selected file feedback */}
                      {submitFiles[a._id] ? (
                        <p className="text-xs text-green-600 flex items-center gap-1">
                          <span>✓</span> {submitFiles[a._id].name}
                        </p>
                      ) : !isPastDeadline && (
                        <p className="text-xs text-gray-400">PDF, DOC, DOCX, TXT or ZIP · max 20 MB</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
