// Local thumbnail assets
// Local thumbnail assets
import assesmentThumb from "../../assets/assesment-thumb.png";
import evrikaThumb from "../../assets/evrika-thumb.png";
import workshopThumb from "../../assets/workshop-thumb.png";

export const API_VLOGS_URL = "http://localhost:6969/api/vlogs";

// Postări demo inițiale (se folosesc automat dacă baza de date MongoDB este complet goală la prima pornire)
const INITIAL_SEED_VLOGS = [
  {
    title: "ASSESMENT CENTER VLOG IT #1",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "local:assesment",
    views: 200,
    tags: ["IT", "SEDINTA"],
    description:
      "Primul vlog din seria de Assessment Center a departamentului de IT! Vedem cum s-au pregătit colegii pentru recrutări, ce provocări tehnice au pregătit și atmosfera din culise după ședință.",
  },
  {
    title: "EVRIKA VLOG IT #2",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "local:evrika",
    views: 200,
    tags: ["IT", "EVRIKA"],
    description:
      "Am ieșit din zona de confort la Evrika! O zi plină de idei noi, demo-uri rapide și momente amuzante alături de echipa de dezvoltare și organizare.",
  },
  {
    title: "VLOG IT DE LA WORKSHOP",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
    views: 500,
    tags: ["Workshop", "IT"],
    description:
      "Recapitulare completă de la workshop-ul de frontend și arhitectură web! Discutăm despre React, state management, UI curat și ce am învățat împreună în sala de curs.",
  },
  {
    title: "NOAPTEA HACKATHONULUI VLOG IT #4",
    youtubeId: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
    views: 420,
    tags: ["IT", "HACKATHON"],
    description:
      "24 de ore de cod, cafea și debugging live! Urmărește cum echipele au construit de la zero aplicații funcționale până la prezentarea finală de dimineață.",
  },
];

/**
 * Transformă un document Vlog primit din MongoDB în formatul așteptat de componentele React.
 */
export function normalizeVlog(v) {
  let resolvedThumbnail = v.thumbnail || "";
  if (resolvedThumbnail === "local:assesment" || v.title === "ASSESMENT CENTER VLOG IT #1") {
    resolvedThumbnail = assesmentThumb;
  } else if (resolvedThumbnail === "local:evrika" || v.title === "EVRIKA VLOG IT #2") {
    resolvedThumbnail = evrikaThumb;
  } else if (resolvedThumbnail === "local:workshop" || v.title === "VLOG IT DE LA WORKSHOP") {
    resolvedThumbnail = workshopThumb;
  }

  // În MongoDB, `likes` este un array de ObjectId-uri ale userilor care au dat like
  const likedBy = Array.isArray(v.likes) ? v.likes.map((id) => String(id)) : [];

  return {
    ...v,
    id: v._id || v.id,
    thumbnail: resolvedThumbnail,
    likes: likedBy.length,
    likedBy,
    createdAt: v.createdAt
      ? new Date(v.createdAt).toLocaleDateString("ro-RO", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "Recent",
    comments: Array.isArray(v.comments)
      ? v.comments.map((c) => ({
          id: c._id || c.id || `c-${Math.random()}`,
          author: c.username || c.author || "Influencer IT",
          text: c.text,
          createdAt: c.createdAt
            ? new Date(c.createdAt).toLocaleTimeString("ro-RO", {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "Just now",
        }))
      : [],
  };
}

/**
 * Helper pentru a lua token-ul JWT din localStorage
 */
function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/**
 * 1. GET /api/vlogs - Preia toate vlogurile din MongoDB
 */
export async function fetchVlogsFromApi() {
  const response = await fetch(API_VLOGS_URL);
  if (!response.ok) {
    throw new Error("Eroare la încărcarea vlogurilor de pe server.");
  }
  const data = await response.json();

  // Dacă baza de date este goală, afișăm postările demo inițiale
  if (Array.isArray(data) && data.length === 0) {
    return INITIAL_SEED_VLOGS.map((item, index) =>
      normalizeVlog({ ...item, _id: `demo-${index + 1}`, likes: [], comments: [] })
    );
  }

  return data.map(normalizeVlog);
}

/**
 * 2. POST /api/vlogs - Creează un vlog nou în MongoDB (necesită autentificare)
 */
export async function createVlogInApi(vlogPayload) {
  const response = await fetch(API_VLOGS_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(vlogPayload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Eroare la crearea vlogului.");
  }
  return normalizeVlog(data);
}

/**
 * 3. POST /api/vlogs/:id/view - Incrementează vizualizările în MongoDB
 */
export async function incrementVlogViewInApi(vlogId) {
  const response = await fetch(`${API_VLOGS_URL}/${vlogId}/view`, {
    method: "POST",
  });
  if (!response.ok) return null;
  const data = await response.json();
  return normalizeVlog(data);
}

/**
 * 4. POST /api/vlogs/:id/like - Dă sau scoate like în MongoDB (necesită autentificare)
 */
export async function toggleVlogLikeInApi(vlogId) {
  const response = await fetch(`${API_VLOGS_URL}/${vlogId}/like`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Eroare la actualizarea like-ului.");
  }
  return normalizeVlog(data);
}

/**
 * 5. POST /api/vlogs/:id/comments - Adaugă un comentariu în MongoDB (necesită autentificare)
 */
export async function addVlogCommentInApi(vlogId, text) {
  const response = await fetch(`${API_VLOGS_URL}/${vlogId}/comments`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ text }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Eroare la adăugarea comentariului.");
  }
  return normalizeVlog(data);
}

/**
 * 6. DELETE /api/vlogs/:id - Șterge un vlog din MongoDB (doar autorul lui poate șterge)
 */
export async function deleteVlogInApi(vlogId) {
  const response = await fetch(`${API_VLOGS_URL}/${vlogId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Eroare la ștergerea vlogului.");
  }
  return data;
}
export function getYouTubeEmbedUrl(youtubeId) {
  return `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`;
}