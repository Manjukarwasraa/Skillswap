import axios from 'axios';

var api = axios.create({
  baseURL: `${process.env.REACT_APP_API_URL}/api`
});

api.interceptors.request.use(function(config) {
  var token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

export default api;
