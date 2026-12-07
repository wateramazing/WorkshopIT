// 1. Importăm Express pentru a putea crea un obiect Router (un mini-server modular pentru rutele de autentificare)
import express from "express";

// 2. Importăm bcryptjs, librăria cu care criptăm (hash-uim) parolele înainte de a le salva în baza de date
// și cu care verificăm parola la login
import bcrypt from "bcryptjs";

// 3. Importăm jsonwebtoken (JWT), librăria cu care generăm "biletul de intrare" (token-ul) pentru utilizatorul logat
import jwt from "jsonwebtoken";

// 4. Importăm modelul User creat la pasul anterior (observă extensia obligatorie .js în Node)
import User from "../models/User.js";

// 5. Inițializăm router-ul Express. Pe el vom defini rutele `/register` și `/login`
const router = express.Router();

// ============================================================================
// RUTA 1: ÎNREGISTRARE CONT NOU -> POST /api/auth/register
// ============================================================================
// Folosim `async` pentru că operațiile cu baza de date (MongoDB) și criptarea parolei durează câteva milisecunde
// și trebuie să le așteptăm cu `await`.
// `req` (request) = cererea venită de la frontend (conține datele trimise de user)
// `res` (response) = răspunsul pe care îl trimitem noi înapoi la frontend
router.post("/register", async (req, res) => {
  try {
    // Extragem (destructuring) câmpurile trimise de frontend în corpul cererii (`req.body`)
    const { username, email, password } = req.body;

    // Verificăm dacă utilizatorul a trimis toate cele 3 câmpuri obligatorii
    if (!username || !email || !password) {
      // Status HTTP 400 = "Bad Request" (cerere invalidă / date lipsă)
      return res.status(400).json({ message: "Toate câmpurile sunt obligatorii!" });
    }

    // Verificăm dacă parola are măcar 6 caractere (o validare minimă de securitate)
    if (password.length < 6) {
      return res.status(400).json({ message: "Parola trebuie să aibă cel puțin 6 caractere!" });
    }

    // Căutăm în colecția `users` din MongoDB dacă există deja un cont cu acest email
    // `email.toLowerCase().trim()` asigură că comparăm formatul curat
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });

    // Dacă `existingUser` nu este null, înseamnă că emailul este deja folosit
    if (existingUser) {
      return res.status(400).json({ message: "Există deja un cont cu acest email!" });
    }

    // Generăm un "salt" (un șir aleatoriu de caractere) de complexitate 10.
    // Salt-ul face ca două parole identice (ex: "123456") să producă hash-uri complet diferite în baza de date.
    const salt = await bcrypt.genSalt(10);

    // Transformăm parola în clar (ex: "parola123") într-un hash ireversibil (ex: "$2b$10$X9f...")
    const hashedPassword = await bcrypt.hash(password, salt);

    // Salvăm noul utilizator în baza de date MongoDB folosind modelul `User`
    const newUser = await User.create({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword, // Salvăm parola criptată, NICIODATĂ varianta în clar!
    });

    // Generăm un token JWT semnat cu cheia noastră secretă din `.env` (`process.env.JWT_SECRET`).
    // În interiorul token-ului punem `id`-ul unic al utilizatorului creat de MongoDB (`newUser._id`).
    // `expiresIn: "7d"` înseamnă că utilizatorul rămâne logat 7 zile înainte să expire token-ul.
    const token = jwt.sign(
      { id: newUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Status HTTP 201 = "Created" (resursa a fost creată cu succes în baza de date).
    // Trimitem înapoi la frontend token-ul și datele publice ale userului (FĂRĂ parolă!).
    return res.status(201).json({
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        avatar: newUser.avatar,
      },
    });
  } catch (error) {
    // Dacă apare orice eroare neprevăzută (ex: baza de date e oprită), o afișăm în terminal
    console.error("Eroare la register:", error);
    // Status HTTP 500 = "Internal Server Error" (eroare pe server)
    return res.status(500).json({ message: "Eroare de server la înregistrare." });
  }
});

// ============================================================================
// RUTA 2: AUTENTIFICARE (LOGIN) -> POST /api/auth/login
// ============================================================================
router.post("/login", async (req, res) => {
  try {
    // Extragem email-ul și parola trimise din formularul de Login
    const { email, password } = req.body;

    // Verificăm dacă ambele câmpuri au fost completate
    if (!email || !password) {
      return res.status(400).json({ message: "Introdu email-ul și parola!" });
    }

    // Căutăm utilizatorul în MongoDB după email
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Dacă nu găsim niciun utilizator cu acel email, returnăm eroare
    // (Din motive de securitate, dăm un mesaj generic ca să nu spunem exact dacă emailul există sau nu)
    if (!user) {
      return res.status(400).json({ message: "Email sau parolă incorectă!" });
    }

    // Comparăm parola introdusă acum (`password` - în clar) cu parola criptată din baza de date (`user.password`).
    // `bcrypt.compare` returnează `true` dacă se potrivesc sau `false` dacă nu.
    const isMatch = await bcrypt.compare(password, user.password);

    // Dacă parola nu se potrivește, oprim execuția și trimitem eroare
    if (!isMatch) {
      return res.status(400).json({ message: "Email sau parolă incorectă!" });
    }

    // Dacă emailul există și parola e corectă, generăm token-ul JWT
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Status HTTP 200 = "OK". Trimitem token-ul și datele utilizatorului la frontend
    return res.status(200).json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Eroare la login:", error);
    return res.status(500).json({ message: "Eroare de server la autentificare." });
  }
});

// Exportăm router-ul ca să îl putem lega în fișierul principal `server.js`
export default router;