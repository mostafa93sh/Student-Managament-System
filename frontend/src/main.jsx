import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const lang = localStorage.getItem('lang') || 'en';
document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
document.documentElement.lang = lang;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
