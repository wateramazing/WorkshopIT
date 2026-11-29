import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './App.css'
import Navbar from './components/Navbar/Navbar.jsx'
import HomePage from './pages/home/Home.jsx'
import LoginPage from './pages/login/Login.jsx'
import SignUpPage from './pages/sign_up/SignUp.jsx'

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("currentUser")
    return saved ? JSON.parse(saved) : null
  })

  function handleLogin(userData) {
    setUser(userData)
    localStorage.setItem("currentUser", JSON.stringify(userData))
  }

  function handleLogout() {
    setUser(null)
    localStorage.removeItem("currentUser")
  }

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Navbar user={user} onLogout={handleLogout} />

        <main className="app-content">
          <Routes>
            <Route path="/" element={<HomePage user={user} />} />
            <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
            <Route path="/register" element={<SignUpPage />} />
            <Route path="/vlogs" element={<div style={{ padding: "60px", textAlign: "center" }}>Pagina de Vloguri (urmeaza)</div>} />
            <Route path="/profile" element={<div style={{ padding: "60px", textAlign: "center" }}>Pagina de Profil (urmeaza)</div>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App