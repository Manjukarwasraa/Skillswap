import axios from 'axios';

var api = axios.create({
  baseURL: 'https://skillswap-final-zuv6.onrender.com/api'
});

api.interceptors.request.use(function(config) {
  var token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

export default api;
