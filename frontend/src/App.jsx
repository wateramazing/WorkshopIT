import { useState } from 'react'
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import './App.css'
import Navbar from './components/Navbar/Navbar.jsx'
import HomePage from './pages/home/Home.jsx'
import LoginPage from './pages/login/Login.jsx'
import SignUpPage from './pages/sign_up/SignUp.jsx'
import VlogsPage from './pages/vlogs/Vlogs.jsx'
import ProfilePage from './pages/profile/Profile.jsx'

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
    localStorage.removeItem("token")
  }

  function handleUpdateUser(updatedUser) {
    setUser(updatedUser)
    try {
      localStorage.setItem("currentUser", JSON.stringify(updatedUser))
      const regRaw = localStorage.getItem("registeredUser")
      if (regRaw) {
        const reg = JSON.parse(regRaw)
        if (!reg.email || reg.email === updatedUser.email) {
          localStorage.setItem("registeredUser", JSON.stringify({ ...reg, ...updatedUser }))
        }
      }
    } catch {
      // Ignore storage quota errors
    }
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
            <Route path="/vlogs" element={<VlogsPage user={user} />} />
            <Route
              path="/profile"
              element={
                user ? (
                  <ProfilePage user={user} onUpdateUser={handleUpdateUser} />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App