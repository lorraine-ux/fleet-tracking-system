import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import Login from './components/Login';
import Register from './components/Register';
import MapView from './components/MapView';

function App() {
  // auth state holds both user and token
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('auth');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { user: null, token: null };
      }
    }
    return { user: null, token: null };
  });

  const handleLogin = ({ user, token }) => {
    console.log('handleLogin called with:', { user, token });
    setAuth({ user, token });
    localStorage.setItem('auth', JSON.stringify({ user, token }));
  };

  const handleLogout = React.useCallback(() => {
    console.log('handleLogout called');
    setAuth({ user: null, token: null });
    localStorage.removeItem('auth');
  }, []);

  // whenever we have a token, configure axios default
  useEffect(() => {
    if (auth.token) {
      console.log('Setting Authorization header with token:', auth.token.substring(0, 20) + '...');
      axios.defaults.headers.common['Authorization'] = `Bearer ${auth.token}`;
    } else {
      console.log('Clearing Authorization header');
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [auth.token]);

  // automatically log out if the backend rejects with 401
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      res => res,
      err => {
        console.error('API error:', err.response?.status, err.message);
        if (err.response && err.response.status === 401) {
          console.log('Got 401, logging out');
          handleLogout();
        }
        return Promise.reject(err);
      }
    );
    return () => axios.interceptors.response.eject(interceptor);
  }, [handleLogout]);

  if (!auth.user) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register" element={<Register onRegister={handleLogin} />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<MapView user={auth.user} onLogout={handleLogout} />}
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
