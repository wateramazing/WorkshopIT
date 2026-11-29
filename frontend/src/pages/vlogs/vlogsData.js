export const VLOGS_STORAGE_KEY = "vlogs"

const DEFAULT_VLOGS = [
  {
    id: "vlog-1",
    title: "ASSESMENT CENTER VLOG IT #1",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80",
    views: 200,
    createdAt: "2 days ago",
    tags: ["IT", "SEDINTA"],
    description:
      "Primul vlog din seria de Assessment Center a departamentului de IT! Vedem cum s-au pregătit colegii pentru recrutări, ce provocări tehnice au pregătit și atmosfera din culise după ședință.",
    likes: 100,
    likedBy: [],
    comments: [
      {
        id: "c-101",
        author: "Alexandru Popescu",
        createdAt: "1 day ago",
        text: "Super energie în echipă, abia aștept următoarele episoade!"
      },
      {
        id: "c-102",
        author: "Maria Ionescu",
        createdAt: "20h ago",
        text: "Cea mai tare ședință de până acum!"
      }
    ]
  },
  {
    id: "vlog-2",
    title: "EVRIKA VLOG IT #2",
    youtubeId: "M7lc1UVf-VE",
    thumbnail: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80",
    views: 200,
    createdAt: "3 days ago",
    tags: ["IT", "EVRIKA"],
    description:
      "Am ieșit din zona de confort la Evrika! O zi plină de idei noi, demo-uri rapide și momente amuzante alături de echipa de dezvoltare și organizare.",
    likes: 30,
    likedBy: [],
    comments: [
      {
        id: "c-201",
        author: "Radu Dumitru",
        createdAt: "2 days ago",
        text: "Foarte fain montajul!"
      }
    ]
  },
  {
    id: "vlog-3",
    title: "VLOG IT DE LA WORKSHOP",
    youtubeId: "ysz5S6PUM-U",
    thumbnail: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
    views: 500,
    createdAt: "12h ago",
    tags: ["Workshop", "IT", "Victoria"],
    description:
      "Recapitulare completă de la workshop-ul de frontend și arhitectură web! Discutăm despre React, state management, UI curat și ce am învățat împreună în sala de curs.",
    likes: 99,
    likedBy: [],
    comments: [
      {
        id: "c-301",
        author: "Elena Georgescu",
        createdAt: "8h ago",
        text: "Workshop-ul acesta a fost super util, mulțumim!"
      },
      {
        id: "c-302",
        author: "Vlad Marin",
        createdAt: "5h ago",
        text: "Big up pentru explicațiile clare!"
      }
    ]
  },
  {
    id: "vlog-4",
    title: "RAFFA & HAMPI VS USAIN BOLT VLOG IT #66",
    youtubeId: "jNQXAC9IVRw",
    thumbnail: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80",
    views: 1000,
    createdAt: "5 days ago",
    tags: ["IT", "SPORT", "Raffa", "Hampi"],
    description:
      "Cine aleargă mai repede după un sprint de deployment? Raffa și Hampi au ieșit pe pistă la maraton să demonstreze că programatorii din departamentul IT au și rezistență, nu doar cod curat.",
    likes: 300,
    likedBy: [],
    comments: [
      {
        id: "c-401",
        author: "Andrei Stoica",
        createdAt: "4 days ago",
        text: "Record mondial neoficial în departament!"
      }
    ]
  },
  {
    id: "vlog-5",
    title: "NOAPTEA HACKATHONULUI VLOG IT #4",
    youtubeId: "aqz-KE-bpKQ",
    thumbnail: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
    views: 420,
    createdAt: "1 week ago",
    tags: ["IT", "HACKATHON", "CODE"],
    description:
      "24 de ore de cod, cafea și debugging live! Urmărește cum echipele au construit de la zero aplicații funcționale până la prezentarea finală de dimineață.",
    likes: 64,
    likedBy: [],
    comments: [
      {
        id: "c-501",
        author: "Ioana Stan",
        createdAt: "6 days ago",
        text: "Cafeaua de la 4 dimineața a salvat proiectul!"
      }
    ]
  },
  {
    id: "vlog-6",
    title: "BEHIND THE SCENES DEPLOYMENT VLOG IT #5",
    youtubeId: "tgbNymZ7vqY",
    thumbnail: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80",
    views: 185,
    createdAt: "2 weeks ago",
    tags: ["IT", "DEVOPS", "SEDINTA"],
    description:
      "Cum arată o lansare în producție fără emoții (sau aproape fără emoții). Checklist-uri, monitorizare și retro-ul de după release.",
    likes: 42,
    likedBy: [],
    comments: []
  }
]

/**
 * Load vlogs from localStorage under key "vlogs", seeding 6 demo items if missing.
 */
export function loadVlogs() {
  // Perform migration of demo data if needed
  // This runs on every load to ensure old demo posts are updated
  try {
    const raw = localStorage.getItem(VLOGS_STORAGE_KEY);
    if (raw) {
      const stored = JSON.parse(raw);
      if (Array.isArray(stored)) {
        // Filter out the two posts to delete
        const filtered = stored.filter(v =>
          v.title !== "RAFFA & HAMPI VS USAIN BOLT VLOG IT #66" &&
          v.title !== "BEHIND THE SCENES DEPLOYMENT VLOG IT #5"
        );
        // Update video URLs to Rick Roll for remaining posts
        const updated = filtered.map(v => {
          // Set YouTube ID to Rick Roll (dQw4w9WgXcQ) and clear other URLs
          return {
            ...v,
            youtubeId: "dQw4w9WgXcQ",
            videoUrl: null,
            // Remove specific tags if present
            tags: v.tags.filter(tag => {
              if (v.title === "VLOG IT DE LA WORKSHOP" && tag === "Victoria") return false;
              if (v.title === "NOAPTEA HACKATHONULUI VLOG IT #4" && tag === "CODE") return false;
              return true;
            })
          };
        });
        // Save migrated data back
        localStorage.setItem(VLOGS_STORAGE_KEY, JSON.stringify(updated));
        return updated;
      }
    }
  } catch (e) {
    // If parsing fails, fall back to default seed
  }
  // Existing logic (fallback to defaults if none)
  try {
    const raw = localStorage.getItem(VLOGS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch {}

  localStorage.setItem(VLOGS_STORAGE_KEY, JSON.stringify(DEFAULT_VLOGS))
  return DEFAULT_VLOGS

  try {
    const raw = localStorage.getItem(VLOGS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch {
    // Fallback to default seed if stored JSON is corrupted
  }

  localStorage.setItem(VLOGS_STORAGE_KEY, JSON.stringify(DEFAULT_VLOGS))
  return DEFAULT_VLOGS
}

/**
 * Persist updated vlogs array to localStorage.
 */
export function saveVlogs(vlogs) {
  localStorage.setItem(VLOGS_STORAGE_KEY, JSON.stringify(vlogs))
}

/**
 * Return an embeddable YouTube URL with autoplay enabled when playing.
 */
export function getYouTubeEmbedUrl(youtubeId) {
  return `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`
}
