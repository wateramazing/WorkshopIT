import "./SignUp.css"
import "../login/Login.css"
import InputField from "./input/input.jsx"
import nameImage from "../../assets/fullNameIcon.png"
import phoneImage from "../../assets/phone (1).png"
import emailImage from "../../assets/emailIcon.png"
import lockImage from "../../assets/lockIcon.png"
import bgDecor from "../../assets/Group 218.png"
import { useState } from "react"
import { useNavigate } from "react-router-dom"

export default function SignUpPage() {
    const [fullName, setFullName] = useState("")
    const [telephone, setTelephone] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")

    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const navigate = useNavigate()

    async function handleSignUp(e) {
        e.preventDefault()
        setErrorMessage("")
        setSuccessMessage("")

        if (!fullName || !telephone || !email || !password || !confirmPassword) {
            setErrorMessage("Te rugam sa completezi toate campurile!")
            return
        }

        if (password.length < 6) {
            setErrorMessage("Parola trebuie sa aiba cel putin 6 caractere!")
            return
        }

        if (password !== confirmPassword) {
            setErrorMessage("Parolele nu coincid!")
            return
        }

        try {
            setIsLoading(true)

            // Trimitem cererea POST către backend-ul tău Express
            const response = await fetch("http://localhost:6969/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username: fullName, // Backend-ul așteaptă câmpul `username`
                    email,
                    password,
                }),
            })

            const data = await response.json()

            // Dacă serverul a răspuns cu eroare (ex: 400 - email deja folosit)
            if (!response.ok) {
                setErrorMessage(data.message || "Eroare la crearea contului!")
                return
            }

            setSuccessMessage("Cont creat cu succes in MongoDB! Te redirectionam spre Login...")

            setTimeout(() => {
                navigate("/login")
            }, 1200)
        } catch (error) {
            console.error("Eroare rețea la register:", error)
            setErrorMessage("Nu s-a putut contacta serverul. Verifica daca backend-ul este pornit!")
        } finally {
            setIsLoading(false)
        }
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

            <div className="signup-container">
                <div className="title-wrapper">
                    <p>Pregatit sa devii influencer IT?</p>
                </div>

                <form className="inputs-wrapper" onSubmit={handleSignUp}>
                    <InputField
                        text="Full name"
                        image={nameImage}
                        value={fullName}
                        setThing={setFullName}
                    />
                    <InputField
                        text="Telephone"
                        type="tel"
                        image={phoneImage}
                        value={telephone}
                        setThing={setTelephone}
                    />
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
                    <InputField
                        text="Confirm Password"
                        type="password"
                        image={lockImage}
                        value={confirmPassword}
                        setThing={setConfirmPassword}
                    />

                    {errorMessage && <p className="feedback-error">{errorMessage}</p>}
                    {successMessage && <p className="feedback-success">{successMessage}</p>}

                    <div className="button-wrapper">
                        <button type="submit" disabled={isLoading}>
                            {isLoading ? "Se creeaza..." : "Sign up"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}