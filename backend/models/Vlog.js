// 1. Importăm librăria mongoose pentru a defini schema și modelul din MongoDB
import mongoose from "mongoose";

// 2. Definim o sub-schemă pentru un comentariu individual.
// Fiecare element din array-ul `comments` al unui vlog va respecta această structură.
const commentSchema = new mongoose.Schema({
  // Referință către utilizatorul care a scris comentariul
  user: {
    type: mongoose.Schema.Types.ObjectId, // Tipul special din Mongoose pentru ID-urile unice din MongoDB (_id)
    ref: "User",                          // Îi spune lui Mongoose că acest ID aparține unui document din modelul "User"
    required: true,
  },
  // Salvăm și numele utilizatorului direct pe comentariu pentru a-l afișa ușor în frontend
  username: {
    type: String,
    required: true,
  },
  // Textul propriu-zis al comentariului
  text: {
    type: String,
    required: true,
    trim: true,
  },
  // Data și ora la care a fost postat comentariul
  createdAt: {
    type: Date,
    default: Date.now, // Dacă nu trimitem o dată explicită, pune automat data și ora curentă
  },
});

// 3. Definim schema principală pentru un Vlog (`vlogSchema`)
const vlogSchema = new mongoose.Schema(
  {
    // Titlul vlogului (ex: "ASSESMENT CENTER VLOG IT #1")
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Descrierea vlogului afișată în modalul de detalii
    description: {
      type: String,
      default: "",
      trim: true,
    },

    // ID-ul videoclipului de pe YouTube (ex: "dQw4w9WgXcQ"), folosit pentru embed în modal
    youtubeId: {
      type: String,
      default: "dQw4w9WgXcQ",
    },

    // Link opțional către un video extern sau încărcat (dacă nu e YouTube)
    videoUrl: {
      type: String,
      default: null,
    },

    // Imaginea de previzualizare (thumbnail) a cardului (URL, cale sau Base64)
    thumbnail: {
      type: String,
      default: "",
    },

    // Lista de tag-uri (etichete) asociate vlogului (ex: ["IT", "SEDINTA"])
    tags: {
      type: [String], // Array de șiruri de caractere
      default: [],    // Implicit este o listă goală
    },

    // Numărul de vizualizări ale vlogului
    views: {
      type: Number,
      default: 0,
    },

    // Lista ID-urilor utilizatorilor care au dat like acestui vlog.
    // Numărul total de like-uri va fi pur și simplu `likes.length` (plus eventual un offset pentru demo).
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Utilizatorul care a creat postarea (poate fi null pentru postările demo pre-populate)
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Numele autorului afișat pe postare
    authorName: {
      type: String,
      default: "Vlog IT Team",
    },

    // Lista comentariilor postate la acest vlog (folosește sub-schema `commentSchema` de mai sus)
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  {
    // Adaugă automat `createdAt` și `updatedAt` pentru fiecare vlog
    timestamps: true,
  }
);

// 4. Creăm modelul `Vlog` (colecția din MongoDB se va numi automat "vlogs")
const Vlog = mongoose.model("Vlog", vlogSchema);

// 5. Exportăm modelul pentru a-l folosi în rutele API
export default Vlog;