import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import "./Login.css"
import InputField from "../sign_up/input/input.jsx"
import emailImage from "../../assets/emailIcon.png"
import lockImage from "../../assets/lockIcon.png"
import bgDecor from "../../assets/Group 218.png"

export default function LoginPage({ onLogin }) {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [errorMessage, setErrorMessage] = useState("")
    const [isForgotMode, setIsForgotMode] = useState(false)
    const [resetEmail, setResetEmail] = useState("")
    const [resetError, setResetError] = useState("")
    const [resetSuccess, setResetSuccess] = useState("")
    const navigate = useNavigate()

    function handleLogin(e) {
        e.preventDefault()
        setErrorMessage("")

        if (!email || !password) {
            setErrorMessage("Te rugam sa introduci email-ul si parola!")
            return
        }

        const savedUserRaw = localStorage.getItem("registeredUser")
        if (!savedUserRaw) {
            setErrorMessage("Nu exista niciun cont inregistrat. Creeaza un cont mai intai!")
            return
        }

        const savedUser = JSON.parse(savedUserRaw)
        if (savedUser.email === email && savedUser.password === password) {
            onLogin(savedUser)
            navigate("/")
        } else {
            setErrorMessage("Email sau parola incorecta!")
        }
    }

    function handleForgotSubmit(e) {
        e.preventDefault()
        setResetError("")
        setResetSuccess("")

        const trimmed = resetEmail.trim()
        if (!trimmed || !trimmed.includes("@")) {
            setResetError("Te rugam sa introduci o adresa de e-mail valida!")
            return
        }

        setResetSuccess(`Link-ul de resetare a parolei a fost trimis la ${trimmed}!`)
    }

    function openForgotMode() {
        setErrorMessage("")
        setResetError("")
        setResetSuccess("")
        setResetEmail(email)
        setIsForgotMode(true)
    }

    return (
        <div className="auth-page">
            <svg
                className="auth-bg-decor"
                viewBox="120 0 2052 1048"
                preserveAspectRatio="xMidYMax meet"
            >
                <image href={bgDecor} width="2172" height="1450" />
            </svg>

            <div className="auth-card">
                {!isForgotMode ? (
                    <>
                        <div className="auth-title">
                            <p>Bine ai revenit<br />influencer IT!</p>
                        </div>

                        <form className="auth-form" onSubmit={handleLogin}>
                            <InputField
                                text="E-mail"
                                type="email"
                                image={emailImage}
                                value={email}
                                setThing={setEmail}
                            />
                            <InputField
                                text="Password"
                                type="password"
                                image={lockImage}
                                value={password}
                                setThing={setPassword}
                            />

                            {errorMessage && <p className="auth-error">{errorMessage}</p>}

                            <div className="auth-btn-wrapper">
                                <button type="submit">Log in</button>
                            </div>
                        </form>

                        <div className="auth-links">
                            <button
                                type="button"
                                className="forgot-link"
                                onClick={openForgotMode}
                            >
                                Forgot password
                            </button>
                            <p className="switch-auth-text">
                                No account? Press here to <Link to="/register">sign up</Link>.
                            </p>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="auth-title auth-title-forgot">
                            <p>Forgot password</p>
                        </div>

                        <form className="auth-form" onSubmit={handleForgotSubmit}>
                            <InputField
                                text="E-mail"
                                type="email"
                                image={emailImage}
                                value={resetEmail}
                                setThing={setResetEmail}
                            />

                            {resetError && <p className="auth-error">{resetError}</p>}
                            {resetSuccess && <p className="auth-success">{resetSuccess}</p>}

                            <div className="auth-btn-wrapper auth-btn-wrapper-forgot">
                                <button type="submit">Send</button>
                            </div>
                        </form>

                        <div className="auth-links">
                            <button
                                type="button"
                                className="forgot-link"
                                onClick={() => setIsForgotMode(false)}
                            >
                                Back to Login
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}