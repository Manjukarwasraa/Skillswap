import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

var AuthContext = createContext();

export function AuthProvider(props) {
  var [user, setUser] = useState(null);
  var [loading, setLoading] = useState(true);

  useEffect(function() {
    var token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me')
        .then(function(res) {
          setUser(res.data);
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
    setUser(res.data.user);
    return res.data;
  }

  async function register(data) {
    var res = await api.post('/auth/register', data);
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    return res.data;
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  function updateUser(data) {
    setUser(function(prev) {
      return Object.assign({}, prev, data);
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
