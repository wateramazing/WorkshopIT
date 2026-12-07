import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import vlogRoutes from "./routes/vlogRoutes.js";
import Vlog from "./models/Vlog.js";

const app = express();
const PORT = process.env.PORT || 6969;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Facem folderul `uploads/` accesibil public pentru redarea videoclipurilor încărcate
const uploadsDir = fileURLToPath(new URL("./uploads", import.meta.url));
app.use("/uploads", express.static(uploadsDir));

app.use("/api/auth", authRoutes);
app.use("/api/vlogs", vlogRoutes);

app.get("/", (req, res) => {
  res.status(200).json({ message: "Serverul Vlog IT funcționează!" });
});

// Cele 4 vloguri demo (cu Rick Roll pe ele) care se salvează automat în MongoDB dacă lipsesc
// Generează o listă de ID-uri valide MongoDB pentru like-urile inițiale ale vlogurilor demo
function generateDemoLikes(count) {
  return Array.from({ length: count }, () => new mongoose.Types.ObjectId());
}

// Cele 4 vloguri demo (cu Rick Roll și like-uri inițiale)
const DEMO_VLOGS = [
  {
    title: "ASSESMENT CENTER VLOG IT #1",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "local:assesment",
    views: 348,
    initialLikes: 116,
    tags: ["IT", "SEDINTA"],
    description:
      "Primul vlog din seria de Assessment Center a departamentului de IT!👌",
  },
  {
    title: "EVRIKA VLOG IT #2",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "local:evrika",
    views: 256,
    initialLikes: 34,
    tags: ["IT", "EVRIKA"],
    description:
      "O zi intreaga din cum a decurs evenimentul Evrika!!!",
  },
  {
    title: "VLOG IT DE LA WORKSHOP",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
    views: 405,
    initialLikes: 99,
    tags: ["Workshop", "IT"],
    description:
      "descriereDescriereeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
  },
  {
    title: "NOAPTEA HACKATHONULUI VLOG IT #4",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
    views: 280,
    initialLikes: 64,
    tags: ["IT", "HACKATHON"],
    description:
      "Vlog de la hackaton😎",
  },
];

async function seedDemoVlogsIfMissing() {
  for (const { initialLikes, ...demoData } of DEMO_VLOGS) {
    const existing = await Vlog.findOne({ title: demoData.title });
    if (!existing) {
      await Vlog.create({
        ...demoData,
        likes: generateDemoLikes(initialLikes),
      });
    } else {
      existing.description = demoData.description;
      existing.tags = demoData.tags;
      existing.views = demoData.views;
      existing.thumbnail = demoData.thumbnail;
      existing.youtubeId = demoData.youtubeId;
      existing.likes = generateDemoLikes(initialLikes);
      await existing.save();
    }
  }
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("Conectat cu succes la MongoDB!");
    await seedDemoVlogsIfMissing();

    app.listen(PORT, () => {
      console.log(`Serverul rulează pe http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Eroare la conectarea cu MongoDB:", error.message);
  });

  // Middleware global de erori (returnează mereu JSON, nu HTML)
app.use((err, req, res, next) => {
  console.error("Eroare server:", err.message);
  res.status(err.status || 400).json({
    message: err.message || "Eroare pe server la procesarea cererii.",
  });
});