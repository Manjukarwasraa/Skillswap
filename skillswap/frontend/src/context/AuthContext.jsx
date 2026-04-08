import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

var AuthContext = createContext();

// Normalize user object so user.id is always a string regardless of source
function normalizeUser(userData) {
  if (!userData) return null;
  var normalized = Object.assign({}, userData);
  // MongoDB returns _id, JWT returns id — ensure both are set as strings
  if (!normalized.id && normalized._id) {
    normalized.id = normalized._id.toString();
  } else if (normalized.id) {
    normalized.id = normalized.id.toString();
  }
  if (!normalized._id && normalized.id) {
    normalized._id = normalized.id;
  }
  return normalized;
}

export function AuthProvider(props) {
  var [user, setUser] = useState(null);
  var [loading, setLoading] = useState(true);

  useEffect(function() {
    var token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me')
        .then(function(res) {
          setUser(normalizeUser(res.data));
          setLoading(false);
        })
        .catch(function() {
          localStorage.removeItem('token');
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  async function login(email, password) {
    var res = await api.post('/auth/login', { email: email, password: password });
    localStorage.setItem('token', res.data.token);
    // After login, fetch full profile so we have all fields (skillsOffered, etc.)
    var profileRes = await api.get('/auth/me', {
      headers: { Authorization: 'Bearer ' + res.data.token }
    });
    var fullUser = normalizeUser(profileRes.data);
    setUser(fullUser);
    return res.data;
  }

  async function register(data) {
    var res = await api.post('/auth/register', data);
    localStorage.setItem('token', res.data.token);
    // After register, fetch full profile
    var profileRes = await api.get('/auth/me', {
      headers: { Authorization: 'Bearer ' + res.data.token }
    });
    var fullUser = normalizeUser(profileRes.data);
    setUser(fullUser);
    return res.data;
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  function updateUser(data) {
    setUser(function(prev) {
      return normalizeUser(Object.assign({}, prev, data));
    });
  }

  var value = {
    user: user,
    loading: loading,
    login: login,
    register: register,
    logout: logout,
    updateUser: updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {props.children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
