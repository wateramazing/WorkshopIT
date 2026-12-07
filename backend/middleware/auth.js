// 1. Importăm librăria jsonwebtoken pentru a putea verifica și decoda token-ul primit de la frontend
import jwt from "jsonwebtoken";

// 2. Definim funcția middleware `protect`.
// Orice middleware în Express primește 3 parametri:
// - `req` (request): cererea HTTP venită de la frontend
// - `res` (response): răspunsul pe care îl putem trimite înapoi dacă blocăm cererea
// - `next`: o funcție specială care, atunci când este apelată, îi spune lui Express:
//         "Totul e în regulă, lasă cererea să meargă mai departe la ruta propriu-zisă!"
const protect = (req, res, next) => {
  try {
    // 3. Citim header-ul "Authorization" din cererea HTTP.
    // Standardul în web este ca frontend-ul să trimită token-ul în formatul:
    // Authorization: "Bearer <token_jwt>"
    const authHeader = req.headers.authorization;

    // 4. Verificăm dacă header-ul există și dacă începe cu cuvântul "Bearer "
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      // Status HTTP 401 = "Unauthorized" (neautorizat — utilizatorul nu este logat)
      return res.status(401).json({ message: "Acces interzis. Lipsește token-ul de autentificare." });
    }

    // 5. Extragem doar token-ul propriu-zis, tăind prefixul "Bearer ".
    // `authHeader.split(" ")` împarte textul după spațiu într-un array: ["Bearer", "<token_jwt>"].
    // Elementul de pe poziția `[1]` este chiar token-ul.
    const token = authHeader.split(" ")[1];

    // 6. Verificăm semnătura token-ului folosind cheia noastră secretă din `.env`.
    // Dacă token-ul a fost modificat de cineva sau a expirat (au trecut cele 7 zile),
    // `jwt.verify` aruncă automat o eroare și sare în blocul `catch`.
    // Dacă e valid, `decoded` va fi obiectul pe care l-am pus la `jwt.sign`, adică `{ id: "...", iat: ..., exp: ... }`.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 7. Atașăm `id`-ul utilizatorului direct pe obiectul `req` (`req.userId`).
    // Astfel, orice rută care urmează după acest middleware (ex: creare vlog, like, comentariu)
    // va ști exact cine este utilizatorul logat fără să mai decodeze token-ul încă o dată!
    req.userId = decoded.id;

    // 8. Chemăm `next()` pentru a trece la următorul pas (funcția rutei)
    next();
  } catch (error) {
    // Dacă token-ul este invalid sau expirat, returnăm status 401
    return res.status(401).json({ message: "Token invalid sau expirat. Te rugăm să te loghezi din nou." });
  }
};

// 9. Exportăm funcția middleware pentru a o putea folosi în rutele protejate
export default protect;