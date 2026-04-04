import React, { createContext, useContext, useState } from 'react';

var ToastContext = createContext();

export function ToastProvider(props) {
  var [toasts, setToasts] = useState([]);

  function showToast(message, type) {
    var id = Date.now();
    var toastType = type || 'success';
    setToasts(function(prev) { return prev.concat([{ id: id, message: message, type: toastType }]); });
    setTimeout(function() {
      setToasts(function(prev) { return prev.filter(function(t) { return t.id !== id; }); });
    }, 3500);
  }

  function removeToast(id) {
    setToasts(function(prev) { return prev.filter(function(t) { return t.id !== id; }); });
  }

  return (
    <ToastContext.Provider value={{ showToast: showToast }}>
      {props.children}
      {/* Toast container */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2">
        {toasts.map(function(t) {
          var bg = t.type === 'error' ? 'bg-red-500' : t.type === 'warning' ? 'bg-yellow-500' : 'bg-green-500';
          var icon = t.type === 'error' ? '✕' : t.type === 'warning' ? '⚠' : '✓';
          return (
            <div key={t.id}
              className={'flex items-center gap-3 text-white px-4 py-3 rounded-xl shadow-lg min-w-64 max-w-sm ' + bg}
              style={{ animation: 'slideIn 0.3s ease' }}>
              <span className="font-bold text-lg">{icon}</span>
              <p className="text-sm flex-1">{t.message}</p>
              <button onClick={function() { removeToast(t.id); }} className="text-white opacity-70 hover:opacity-100 text-lg leading-none">✕</button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
