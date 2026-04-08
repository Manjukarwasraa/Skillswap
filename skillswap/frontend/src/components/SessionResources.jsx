import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

var BASE_URL = 'http://localhost:5000';

function getFileUrl(url) {
  if (!url) return '#';
  if (url.startsWith('http')) return url;
  return BASE_URL + url;
}

function getIcon(r) {
  if (r.type === 'video') return '🎬';
  if (r.fileType === '.pdf') return '📄';
  if (r.fileType === '.ppt' || r.fileType === '.pptx') return '📊';
  if (r.fileType === '.mp4' || r.fileType === '.mov' || r.fileType === '.avi') return '🎥';
  return '📎';
}

function getTypeLabel(r) {
  if (r.type === 'video' && r.fileType === 'link') return 'Video Link';
  if (r.fileType === '.pdf') return 'PDF';
  if (r.fileType === '.ppt' || r.fileType === '.pptx') return 'Presentation';
  if (r.fileType === '.mp4' || r.fileType === '.mov' || r.fileType === '.avi') return 'Video File';
  return 'File';
}

export default function SessionResources(props) {
  var sessionId = props.sessionId;
  var isMentor = props.isMentor;
  var toast = useToast();

  var [resources, setResources] = useState([]);
  var [loading, setLoading] = useState(true);
  var [uploading, setUploading] = useState(false);
  var [uploadProgress, setUploadProgress] = useState(0);
  var [showForm, setShowForm] = useState(false);
  var [formType, setFormType] = useState('note');
  var [title, setTitle] = useState('');
  var [file, setFile] = useState(null);
  var [videoLink, setVideoLink] = useState('');
  var fileInputRef = useRef(null);
  var videoFileInputRef = useRef(null);

  useEffect(function() {
    loadResources();
  }, [sessionId]);

  function loadResources() {
    setLoading(true);
    api.get('/resources/' + sessionId)
      .then(function(res) { setResources(res.data); setLoading(false); })
      .catch(function() { setLoading(false); });
  }

  function resetForm() {
    setTitle('');
    setFile(null);
    setVideoLink('');
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (videoFileInputRef.current) videoFileInputRef.current.value = '';
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (uploading) return;

    // Validate
    if (formType === 'video' && !videoLink && !file) {
      toast.showToast('Please paste a video URL or select a video file', 'error');
      return;
    }
    if (formType === 'note' && !file) {
      toast.showToast('Please select a PDF or PPT file to upload', 'error');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      if (formType === 'video' && videoLink) {
        await api.post('/resources/link', {
          sessionId: sessionId,
          title: title || 'Video Resource',
          url: videoLink
        });
        toast.showToast('Video link added successfully!', 'success');
      } else {
        var formData = new FormData();
        formData.append('file', file);
        formData.append('sessionId', sessionId);
        formData.append('title', title || file.name);
        formData.append('type', formType);

        await api.post('/resources/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: function(progressEvent) {
            var pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(pct);
          }
        });
        toast.showToast('Resource uploaded successfully!', 'success');
      }

      resetForm();
      setShowForm(false);
      loadResources();
    } catch (err) {
      var msg = err.response && err.response.data ? err.response.data.message : 'Upload failed. Please try again.';
      toast.showToast(msg, 'error');
    }
    setUploading(false);
    setUploadProgress(0);
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this resource? This cannot be undone.')) return;
    try {
      await api.delete('/resources/' + id);
      setResources(function(prev) { return prev.filter(function(r) { return r._id !== id; }); });
      toast.showToast('Resource deleted.', 'success');
    } catch (err) {
      toast.showToast('Failed to delete resource', 'error');
    }
  }

  function handleCancelForm() {
    resetForm();
    setShowForm(false);
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-lg">Session Resources</h2>
          {resources.length > 0 && (
            <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-medium">
              {resources.length}
            </span>
          )}
        </div>
        {isMentor && (
          <button
            onClick={function() { if (showForm) { handleCancelForm(); } else { setShowForm(true); } }}
            className="text-sm bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition font-medium">
            {showForm ? 'Cancel' : '+ Add Resource'}
          </button>
        )}
      </div>

      {/* Upload form — mentor only */}
      {isMentor && showForm && (
        <form onSubmit={handleUpload} className="bg-gray-50 rounded-xl p-4 mb-4 space-y-3 border border-gray-200">
          {/* Type selector */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={function() { setFormType('note'); setFile(null); setVideoLink(''); if (videoFileInputRef.current) videoFileInputRef.current.value = ''; }}
              className={formType === 'note'
                ? 'flex-1 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white shadow-sm'
                : 'flex-1 py-2 rounded-lg text-sm font-medium bg-white border border-gray-300 text-gray-600 hover:border-indigo-400 transition'}>
              📄 Notes / PPT
            </button>
            <button
              type="button"
              onClick={function() { setFormType('video'); setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
              className={formType === 'video'
                ? 'flex-1 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white shadow-sm'
                : 'flex-1 py-2 rounded-lg text-sm font-medium bg-white border border-gray-300 text-gray-600 hover:border-indigo-400 transition'}>
              🎬 Video
            </button>
          </div>

          {/* Title */}
          <input
            placeholder={formType === 'note' ? 'Resource title (e.g. Week 1 Notes)' : 'Video title (optional)'}
            value={title}
            onChange={function(e) { setTitle(e.target.value); }}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />

          {formType === 'note' ? (
            <div>
              <label className="block text-xs text-gray-500 mb-1.5 font-medium">Select PDF or PPT file (max 50MB)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.ppt,.pptx"
                onChange={function(e) { setFile(e.target.files[0] || null); }}
                className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white file:text-sm file:font-medium hover:file:bg-indigo-700 file:cursor-pointer cursor-pointer"
              />
              {file && (
                <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1">
                  <span>✓</span> {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <input
                placeholder="Paste video URL (YouTube, Google Drive, etc.)"
                value={videoLink}
                onChange={function(e) { setVideoLink(e.target.value); setFile(null); if (videoFileInputRef.current) videoFileInputRef.current.value = ''; }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              <div className="flex items-center gap-2">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400">or upload video file</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>
              <input
                ref={videoFileInputRef}
                type="file"
                accept=".mp4,.mov,.avi"
                onChange={function(e) { setFile(e.target.files[0] || null); setVideoLink(''); }}
                className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white file:text-sm file:font-medium hover:file:bg-indigo-700 file:cursor-pointer cursor-pointer"
              />
              {file && (
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <span>✓</span> {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>
          )}

          {/* Upload progress */}
          {uploading && uploadProgress > 0 && uploadProgress < 100 && (
            <div>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: uploadProgress + '%' }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60 flex items-center justify-center gap-2">
            {uploading ? (
              <React.Fragment>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Uploading...
              </React.Fragment>
            ) : (
              formType === 'note' ? '📤 Upload File' : '📤 Save Resource'
            )}
          </button>
        </form>
      )}

      {/* Resources list */}
      {loading ? (
        <div className="flex items-center justify-center py-8 gap-2 text-gray-400">
          <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span className="text-sm">Loading resources...</span>
        </div>
      ) : resources.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-3xl mb-2">📂</p>
          <p className="text-gray-400 text-sm">
            {isMentor ? 'No resources yet. Upload notes or videos for your learners.' : 'No resources uploaded yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {resources.map(function(r) {
            return (
              <div key={r._id} className="flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-xl px-4 py-3 transition group">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">{getIcon(r)}</span>
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-gray-800 truncate">{r.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {getTypeLabel(r)} · {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <a
                    href={getFileUrl(r.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-200 transition font-medium whitespace-nowrap">
                    {r.type === 'video' ? '▶ Watch' : '⬇ Download'}
                  </a>
                  {isMentor && (
                    <button
                      onClick={function() { handleDelete(r._id); }}
                      className="text-xs bg-red-100 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-200 transition opacity-0 group-hover:opacity-100">
                      Delete
                    </button>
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
