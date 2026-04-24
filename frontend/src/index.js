import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './styles/global.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    <App />
    <Toaster position="top-right" toastOptions={{
      style: { fontFamily: 'Inter, sans-serif', fontSize: '14px' },
      success: { iconTheme: { primary: '#e03030', secondary: '#fff' } }
    }} />
  </BrowserRouter>
);
