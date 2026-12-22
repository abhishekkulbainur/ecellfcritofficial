import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import App from './App.jsx';
import './styles/theme.css';
import './styles/base.css';
import './styles/components.css';

const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin/*"
          element={(
            <Suspense fallback={<div style={{ padding: '3rem', textAlign: 'center', fontFamily: 'var(--font-mono)' }}>Loading Admin Console...</div>}>
              <AdminApp />
            </Suspense>
          )}
        />
        <Route path="*" element={<App />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
