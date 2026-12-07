// 1. Importăm Express pentru a crea router-ul pentru vloguri
import express from "express";

// 2. Importăm modelul Vlog (colecția "vlogs" din MongoDB)
import Vlog from "../models/Vlog.js";

// 3. Importăm modelul User (avem nevoie de el când un user lasă un comentariu sau creează un vlog,
// ca să îi luăm username-ul din baza de date)
import User from "../models/User.js";

// 4. Importăm middleware-ul `protect` (paznicul care verifică token-ul JWT la rutele unde trebuie să fii logat)
import protect from "../middleware/auth.js";

// Sus în backend/routes/vlogRoutes.js (lângă celelalte importuri):
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";

const uploadsDir = fileURLToPath(new URL("../uploads", import.meta.url));
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniquePrefix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${uniquePrefix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // Maxim 500MB pentru înregistrări OBS
});

// 5. Inițializăm router-ul
const router = express.Router();

// ============================================================================
// RUTA 1: OBȚINE TOATE VLOGURILE -> GET /api/vlogs (Rută PUBLICĂ)
// ============================================================================
// Oricine poate vedea lista de vloguri, chiar dacă nu este logat, deci NU punem `protect` aici.
router.get("/", async (req, res) => {
  try {
    // Căutăm toate documentele din colecția `vlogs` și le sortăm descrescător după data creării
    // (`createdAt: -1` înseamnă cele mai noi postări primele)
    const vlogs = await Vlog.find().sort({ createdAt: -1 });

    // Trimitem lista de vloguri înapoi la frontend cu status 200 (OK)
    return res.status(200).json(vlogs);
  } catch (error) {
    console.error("Eroare la preluarea vlogurilor:", error);
    return res.status(500).json({ message: "Eroare de server la încărcarea vlogurilor." });
  }
});

// ============================================================================
// RUTA 2: CREEAZĂ UN VLOG NOU -> POST /api/vlogs (Rută PROTEJATĂ)
// ============================================================================
// Observă că am pus `protect` ca al doilea argument!
// Express va rula mai întâi `protect`: dacă userul e logat, setează `req.userId` și apelează `next()`.
router.post("/", protect, async (req, res) => {
  try {
    // Extragem datele trimise de frontend din modalul "Create Post"
    const { title, description, youtubeId, videoUrl, thumbnail, tags } = req.body;

    // Validăm că există cel puțin un titlu
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Titlul vlogului este obligatoriu!" });
    }

    // Căutăm utilizatorul logat în baza de date după `req.userId` (setat de middleware-ul `protect`)
    // ca să îi salvăm numele (`username`) ca autor al postării
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "Utilizatorul nu a fost găsit." });
    }

    // Creăm documentul nou în colecția `vlogs` din MongoDB
    const newVlog = await Vlog.create({
      title: title.trim(),
      description: description ? description.trim() : "",
      youtubeId: youtubeId || "dQw4w9WgXcQ",
      videoUrl: videoUrl || null,
      thumbnail: thumbnail || "",
      tags: Array.isArray(tags) ? tags : [],
      views: 0,
      likes: [],
      author: user._id,          // Legăm postarea de ID-ul utilizatorului
      authorName: user.username, // Salvăm și numele lui pentru afișare rapidă
      comments: [],
    });

    // Returnăm vlogul nou creat cu status 201 (Created)
    return res.status(201).json(newVlog);
  } catch (error) {
    console.error("Eroare la crearea vlogului:", error);
    return res.status(500).json({ message: "Eroare de server la crearea vlogului." });
  }
});

// ============================================================================
// RUTA 3: ȘTERGE UN VLOG -> DELETE /api/vlogs/:id (Rută PROTEJATĂ)
// ============================================================================
// `:id` este un parametru dinamic în URL (ex: /api/vlogs/674a1b2c3d...)
router.delete("/:id", protect, async (req, res) => {
  try {
    // Căutăm vlogul după ID-ul primit în URL (`req.params.id`)
    const vlog = await Vlog.findById(req.params.id);

    // Dacă nu există niciun vlog cu acel ID, returnăm 404 (Not Found)
    if (!vlog) {
      return res.status(404).json({ message: "Vlogul nu a fost găsit." });
    }

    // Verificăm dacă utilizatorul logat (`req.userId`) este chiar autorul vlogului!
    // Folosim `.toString()` pentru că `vlog.author` este un obiect ObjectId din MongoDB, iar `req.userId` e string.
    if (!vlog.author || vlog.author.toString() !== req.userId) {
      // Status HTTP 403 = "Forbidden" (logat, dar nu ai permisiunea să ștergi postarea altcuiva)
      return res.status(403).json({ message: "Nu ai permisiunea să ștergi acest vlog!" });
    }

    // Ștergem vlogul din baza de date
    await vlog.deleteOne();

    return res.status(200).json({ message: "Vlog șters cu succes!", id: req.params.id });
  } catch (error) {
    console.error("Eroare la ștergerea vlogului:", error);
    return res.status(500).json({ message: "Eroare de server la ștergerea vlogului." });
  }
});

// ============================================================================
// RUTA 4: CREȘTE NUMĂRUL DE VIZUALIZĂRI -> POST /api/vlogs/:id/view (Rută PUBLICĂ)
// ============================================================================
// O apelăm când cineva deschide modalul unui vlog pentru a-l viziona
router.post("/:id/view", async (req, res) => {
  try {
    // `findByIdAndUpdate` caută vlogul după ID și îi mărește câmpul `views` cu +1 folosind operatorul `$inc` (increment).
    // Opțiunea `{ new: true }` îi spune lui Mongoose să ne returneze documentul DUPĂ modificare (cu valoarea nouă).
    const vlog = await Vlog.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!vlog) {
      return res.status(404).json({ message: "Vlogul nu a fost găsit." });
    }

    return res.status(200).json(vlog);
  } catch (error) {
    console.error("Eroare la incrementarea vizualizărilor:", error);
    return res.status(500).json({ message: "Eroare de server." });
  }
});

// ============================================================================
// RUTA 5: LIKE / UNLIKE (TOGGLE) -> POST /api/vlogs/:id/like (Rută PROTEJATĂ)
// ============================================================================
router.post("/:id/like", protect, async (req, res) => {
  try {
    const vlog = await Vlog.findById(req.params.id);

    if (!vlog) {
      return res.status(404).json({ message: "Vlogul nu a fost găsit." });
    }

    // Verificăm dacă ID-ul utilizatorului logat (`req.userId`) se află deja în array-ul `vlog.likes`
    const alreadyLiked = vlog.likes.some((id) => id.toString() === req.userId);

    if (alreadyLiked) {
      // Dacă a dat deja like -> scoatem ID-ul lui din array (UNLIKE)
      vlog.likes = vlog.likes.filter((id) => id.toString() !== req.userId);
    } else {
      // Dacă nu a dat like încă -> adăugăm ID-ul lui în array (LIKE)
      vlog.likes.push(req.userId);
    }

    // Salvăm modificările în MongoDB
    await vlog.save();

    // Trimitem înapoi vlogul actualizat (frontend-ul va vedea noul array `likes` și lungimea lui)
    return res.status(200).json(vlog);
  } catch (error) {
    console.error("Eroare la like:", error);
    return res.status(500).json({ message: "Eroare de server la like." });
  }
});

// ============================================================================
// RUTA 6: ADAUGĂ UN COMENTARIU -> POST /api/vlogs/:id/comments (Rută PROTEJATĂ)
// ============================================================================
router.post("/:id/comments", protect, async (req, res) => {
  try {
    const { text } = req.body;

    // Verificăm ca textul comentariului să nu fie gol
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comentariul nu poate fi gol!" });
    }

    // Căutăm atât vlogul, cât și utilizatorul care comentează
    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) {
      return res.status(404).json({ message: "Vlogul nu a fost găsit." });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "Utilizatorul nu a fost găsit." });
    }

    // Adăugăm noul comentariu în array-ul `comments` al vlogului
    vlog.comments.push({
      user: user._id,
      username: user.username,
      text: text.trim(),
    });

    // Salvăm vlogul actualizat în MongoDB
    await vlog.save();

    // Returnăm vlogul cu lista nouă de comentarii (status 201 Created)
    return res.status(201).json(vlog);
  } catch (error) {
    console.error("Eroare la adăugarea comentariului:", error);
    return res.status(500).json({ message: "Eroare de server la comentariu." });
  }
});

router.post("/upload", protect, upload.single("video"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Nu a fost trimis niciun fișier video." });
  }

  const videoUrl = `http://localhost:${process.env.PORT || 6969}/uploads/${req.file.filename}`;
  return res.status(201).json({ videoUrl });
});

// Exportăm router-ul
export default router;