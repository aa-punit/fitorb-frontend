import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import axios from 'axios'

// axios.defaults.baseURL = 'http://localhost:5000';
axios.defaults.baseURL = 'https://fitorb-backend.vercel.app/';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)
