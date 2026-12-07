// 1. Importăm pachetul "mongoose" din node_modules.
// Folosim sintaxa "import ... from ..." (ES Modules) deoarece în package.json avem "type": "module".
// Mongoose este librăria care face legătura dintre codul nostru Node.js și baza de date MongoDB.
import mongoose from "mongoose";

// 2. Creăm o "Schema" (un șablon / o structură) folosind constructorul `new mongoose.Schema(...)`.
// MongoDB este o bază de date NoSQL (fără tabele fixe ca în SQL), deci în mod normal poți salva orice formă de JSON.
// Mongoose ne ajută să impunem reguli stricte: ce câmpuri are un User, ce tip de date au și dacă sunt obligatorii.
const userSchema = new mongoose.Schema(
  // Primul argument al lui `mongoose.Schema`: obiectul cu definiția câmpurilor (proprietăților) unui utilizator
  {
    // Câmpul "username" (numele afișat al utilizatorului pe site)
    username: {
      type: String,     // Valoarea trebuie să fie text (șir de caractere)
      required: true,   // Câmp obligatoriu: dacă cineva încearcă să creeze un user fără username, Mongoose dă eroare
      trim: true,       // Curăță automat spațiile goale de la început și sfârșit (ex: "  Alex  " devine "Alex")
    },

    // Câmpul "email" (adresa de email folosită la înregistrare și autentificare)
    email: {
      type: String,     // Valoarea trebuie să fie text
      required: true,   // Câmp obligatoriu
      unique: true,     // Creează un index unic în MongoDB: nu permite două conturi cu aceeași adresă de email
      lowercase: true,  // Transformă automat toate literele în litere mici (ex: "Alex@Mail.com" -> "alex@mail.com")
      trim: true,       // Elimină spațiile accidentale de la început/sfârșit
    },

    // Câmpul "password" (parola contului)
    password: {
      type: String,     // Valoarea este text (în practică, va fi șirul criptat/hash-uit generat de bcryptjs)
      required: true,   // Câmp obligatoriu: nu poți avea cont fără parolă
    },

    // Câmpul "avatar" (imaginea de profil a utilizatorului)
    avatar: {
      type: String,     // Salvăm fie un URL către o imagine, fie un string Base64
      default: "",      // Dacă utilizatorul nu își pune poză la înregistrare, câmpul primește automat text gol ("") în loc de undefined
    },
  },

  // Al doilea argument al lui `mongoose.Schema`: obiectul de opțiuni pentru întreaga schemă
  {
    // `timestamps: true` îi spune lui Mongoose să adauge și să gestioneze singur două câmpuri extra în fiecare document:
    // - `createdAt`: data și ora exactă când a fost creat contul
    // - `updatedAt`: data și ora ultimei modificări aduse contului
    timestamps: true,
  }
);

// 3. Transformăm șablonul (`userSchema`) într-un "Model" funcțional (`User`).
// Modelul este obiectul pe care îl vom folosi în rute ca să facem operații pe baza de date:
// ex: `User.create(...)`, `User.findOne(...)`, `User.findById(...)`.
// Primul argument `"User"` este numele modelului (singular, cu literă mare) — Mongoose îl transformă automat
// la plural și cu litere mici în numele colecției din MongoDB: `"users"`.
const User = mongoose.model("User", userSchema);

// 4. Exportăm modelul `User` ca export implicit (`default`), ca să îl putem importa în alte fișiere
// (de exemplu în `routes/authRoutes.js` cu `import User from "../models/User.js";`).
export default User;