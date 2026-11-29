import { Link, NavLink, useNavigate } from "react-router-dom"
import "./Navbar.css"
import logoWhite from "../../assets/logo.png"

export default function Navbar({ user, onLogout }) {
    const navigate = useNavigate()

    function handleLogoutClick() {
        onLogout()
        navigate("/")
    }

    return (
        <header className="navbar">
            <Link to="/" className="navbar-logo">
                <span>Vlog</span>
                <img src={logoWhite} alt="IT" />
            </Link>

            <nav className="navbar-links">
                <NavLink to="/vlogs" className="nav-item">
                    Search
                </NavLink>

                {!user ? (
                    <>
                        <NavLink to="/login" className="nav-item">
                            Login
                        </NavLink>
                        <NavLink to="/register" className="nav-item">
                            Register
                        </NavLink>
                    </>
                ) : (
                    <>
                        <NavLink to="/profile" className="nav-item">
                            Profil
                        </NavLink>
                        <button onClick={handleLogoutClick} className="nav-item nav-logout-btn">
                            Logout
                        </button>
                    </>
                )}
            </nav>
        </header>
    )
}