import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { applyPerfTier } from './utils/perfTier.js';
import './index.css';

applyPerfTier();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
