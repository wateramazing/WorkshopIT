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
    const [isLoading, setIsLoading] = useState(false)
    const [isForgotMode, setIsForgotMode] = useState(false)
    const [resetEmail, setResetEmail] = useState("")
    const [resetError, setResetError] = useState("")
    const [resetSuccess, setResetSuccess] = useState("")
    const navigate = useNavigate()

    async function handleLogin(e) {
        e.preventDefault()
        setErrorMessage("")

        if (!email || !password) {
            setErrorMessage("Te rugam sa introduci email-ul si parola!")
            return
        }

        try {
            setIsLoading(true)

            // Trimitem email-ul și parola către backend
            const response = await fetch("http://localhost:6969/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            })

            const data = await response.json()

            if (!response.ok) {
                setErrorMessage(data.message || "Email sau parola incorecta!")
                return
            }

            // Salvăm token-ul JWT primit de la server pentru rutele protejate (like, comment, create post)
            localStorage.setItem("token", data.token)

            // Păstrăm atât `username`, cât și `fullName` ca să fie compatibil cu toate componentele din UI
            const loggedUser = {
                ...data.user,
                id: data.user.id || data.user._id,
                fullName: data.user.username,
            }

            onLogin(loggedUser)
            navigate("/")
        } catch (error) {
            console.error("Eroare rețea la login:", error)
            setErrorMessage("Nu s-a putut contacta serverul. Verifica daca backend-ul este pornit!")
        } finally {
            setIsLoading(false)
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
                                <button type="submit" disabled={isLoading}>
                                    {isLoading ? "Se incarca..." : "Log in"}
                                </button>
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