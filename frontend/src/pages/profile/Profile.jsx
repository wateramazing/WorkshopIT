import { useEffect, useMemo, useRef, useState } from "react"
import bgDecor from "../../assets/Group 218.png"
import VlogModal from "../vlogs/VlogModal.jsx"
import { FilterFunnelIcon, PlayTriangleIcon } from "../vlogs/VlogsIcons.jsx"
import {
  addVlogCommentInApi,
  createVlogInApi,
  deleteVlogInApi,
  fetchVlogsFromApi,
  incrementVlogViewInApi,
  toggleVlogLikeInApi,
} from "../vlogs/vlogsData.js"
import CreatePostModal from "./CreatePostModal.jsx"
import ManageVlogModal from "./ManageVlogModal.jsx"
import { CameraIcon, SmallPlayIcon, ThreeDotsIcon } from "./ProfileIcons.jsx"
import "./Profile.css"

function resizeAvatarToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxSide = 320
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const canvas = document.createElement("canvas")
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext("2d")
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL("image/jpeg", 0.85))
      }
      img.onerror = reject
      img.src = reader.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function ProfilePage({ user, onUpdateUser }) {
  const [vlogs, setVlogs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [editedName, setEditedName] = useState(user?.fullName || user?.username || "")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [manageVlogId, setManageVlogId] = useState(null)
  const [activeVlogId, setActiveVlogId] = useState(null)

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [filterQuery, setFilterQuery] = useState("")
  const [selectedTag, setSelectedTag] = useState("")

  const avatarInputRef = useRef(null)
  const filterRef = useRef(null)

  const currentUserId = String(user?.id || user?._id || "")

  // Încărcăm vlogurile din MongoDB la deschiderea paginii de profil
  useEffect(() => {
    let isMounted = true
    async function loadUserVlogs() {
      try {
        setIsLoading(true)
        const data = await fetchVlogsFromApi()
        if (isMounted) {
          setVlogs(data)
        }
      } catch (error) {
        console.error("Eroare la încărcarea vlogurilor în profil:", error)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }
    loadUserVlogs()
    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!isFilterOpen) return
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setIsFilterOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isFilterOpen])

  // Afișăm doar vlogurile create de utilizatorul logat (după ID-ul din MongoDB)
  const myVlogs = useMemo(() => {
    return vlogs.filter(
      (v) =>
        (v.author && String(v.author) === currentUserId) ||
        (v.authorEmail && v.authorEmail === user.email)
    )
  }, [vlogs, currentUserId, user.email])

  const myTags = useMemo(() => {
    const set = new Set()
    myVlogs.forEach((v) => {
      v.tags?.forEach((t) => set.add(t))
    })
    return Array.from(set)
  }, [myVlogs])

  const filteredMyVlogs = useMemo(() => {
    const q = filterQuery.trim().toLowerCase()
    return myVlogs.filter((vlog) => {
      const matchesQuery =
        !q ||
        vlog.title.toLowerCase().includes(q) ||
        vlog.tags.some((tag) => tag.toLowerCase().includes(q))
      const matchesTag =
        !selectedTag ||
        vlog.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
      return matchesQuery && matchesTag
    })
  }, [myVlogs, filterQuery, selectedTag])

  const manageVlog = useMemo(
    () => vlogs.find((v) => v.id === manageVlogId) || null,
    [vlogs, manageVlogId]
  )

  const activeVlog = useMemo(
    () => vlogs.find((v) => v.id === activeVlogId) || null,
    [vlogs, activeVlogId]
  )

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await resizeAvatarToDataUrl(file)
      onUpdateUser({ ...user, avatar: dataUrl })
    } catch {
      // Ignore unreadable image files
    }
  }

  function handleSaveProfileName(e) {
    e.preventDefault()
    const trimmed = editedName.trim()
    if (!trimmed) return
    onUpdateUser({ ...user, fullName: trimmed, username: trimmed })
    setIsEditingProfile(false)
  }

  // Trimite vlogul nou către POST /api/vlogs și îl adaugă în lista din profil
  async function handleCreateVlog(vlogPayload) {
    const createdVlog = await createVlogInApi(vlogPayload)
    setVlogs((prev) => [createdVlog, ...prev])
  }

  function handleUpdateVlog(vlogId, updates) {
    setVlogs((prev) =>
      prev.map((item) => (item.id === vlogId ? { ...item, ...updates } : item))
    )
  }

  // Șterge vlogul din MongoDB prin DELETE /api/vlogs/:id
  async function handleDeleteVlog(vlogId) {
    try {
      if (!String(vlogId).startsWith("demo-")) {
        await deleteVlogInApi(vlogId)
      }
      setVlogs((prev) => prev.filter((item) => item.id !== vlogId))
    } catch (error) {
      console.error("Eroare la ștergerea vlogului:", error)
      alert(error.message || "Nu s-a putut șterge vlogul.")
    }
  }

  async function handleOpenVlog(vlog) {
    setActiveVlogId(vlog.id)

    if (String(vlog.id).startsWith("demo-")) {
      setVlogs((prev) =>
        prev.map((item) =>
          item.id === vlog.id ? { ...item, views: item.views + 1 } : item
        )
      )
      return
    }

    try {
      const updatedVlog = await incrementVlogViewInApi(vlog.id)
      if (updatedVlog) {
        setVlogs((prev) =>
          prev.map((item) => (item.id === vlog.id ? updatedVlog : item))
        )
      }
    } catch (error) {
      console.error("Eroare la actualizarea vizualizărilor:", error)
    }
  }

  async function handleToggleLike(vlogId) {
    try {
      const updatedVlog = await toggleVlogLikeInApi(vlogId)
      setVlogs((prev) =>
        prev.map((item) => (item.id === vlogId ? updatedVlog : item))
      )
    } catch (error) {
      console.error("Eroare la like:", error)
    }
  }

  async function handleAddComment(vlogId, text) {
    try {
      const updatedVlog = await addVlogCommentInApi(vlogId, text)
      setVlogs((prev) =>
        prev.map((item) => (item.id === vlogId ? updatedVlog : item))
      )
    } catch (error) {
      console.error("Eroare la adăugarea comentariului:", error)
    }
  }

  const hasActiveFilter = filterQuery.trim().length > 0 || selectedTag.length > 0

  return (
    <div className="profile-page">
      <svg
        className="profile-bg-decor"
        viewBox="120 0 2052 1048"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        <image href={bgDecor} width="2172" height="1450" />
      </svg>

      <div className="profile-card">
        <header className="profile-header">
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            className="profile-hidden-input"
            onChange={handleAvatarChange}
          />

          <button
            type="button"
            className="profile-avatar-btn"
            onClick={() => avatarInputRef.current?.click()}
            aria-label="Schimbă poza de profil"
            title="Schimbă poza de profil"
          >
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.fullName || user.username || "Avatar"}
                className="profile-avatar-img"
              />
            ) : (
              <CameraIcon size={34} />
            )}
          </button>

          <div className="profile-user-info">
            {!isEditingProfile ? (
              <h1 className="profile-username">
                {user.fullName || user.username || user.email}
              </h1>
            ) : (
              <form className="profile-edit-form" onSubmit={handleSaveProfileName}>
                <input
                  type="text"
                  className="profile-edit-input"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  placeholder="Numele tău"
                  autoFocus
                />
                <div className="profile-edit-actions">
                  <button type="submit" className="profile-dark-btn profile-save-btn">
                    Save
                  </button>
                  <button
                    type="button"
                    className="profile-cancel-btn"
                    onClick={() => {
                      setEditedName(user.fullName || user.username || "")
                      setIsEditingProfile(false)
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="profile-meta-row">
              <span className="profile-subscribers">
                Subscribers : {user.subscribers ?? 0}
              </span>

              {!isEditingProfile && (
                <button
                  type="button"
                  className="profile-dark-btn profile-edit-btn"
                  onClick={() => {
                    setEditedName(user.fullName || user.username || "")
                    setIsEditingProfile(true)
                  }}
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </header>

        <section className="profile-vlogs-section">
          <h2 className="profile-section-title">My Vlogs</h2>

          <div className="profile-vlogs-toolbar" ref={filterRef}>
            <button
              type="button"
              className="profile-dark-btn profile-create-btn"
              onClick={() => setIsCreateOpen(true)}
            >
              Create Post
            </button>

            <div className="profile-filter-group">
              {hasActiveFilter && (
                <button
                  type="button"
                  className="profile-clear-filter-btn"
                  onClick={() => {
                    setFilterQuery("")
                    setSelectedTag("")
                  }}
                >
                  Reset
                </button>
              )}

              <button
                type="button"
                className="profile-dark-btn profile-filter-btn"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                aria-expanded={isFilterOpen}
              >
                <FilterFunnelIcon />
                <span>Filters</span>
              </button>

              {isFilterOpen && (
                <div className="profile-filter-popover" role="region" aria-label="Filter My Vlogs">
                  <p className="profile-filter-title">FILTER MY VLOGS</p>
                  <input
                    type="text"
                    className="profile-filter-input"
                    placeholder="Search title or tag..."
                    value={filterQuery}
                    onChange={(e) => setFilterQuery(e.target.value)}
                    autoFocus
                  />

                  {myTags.length > 0 && (
                    <div className="profile-filter-chips">
                      {myTags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          className={`profile-filter-chip ${selectedTag === tag ? "is-selected" : ""}`}
                          onClick={() =>
                            setSelectedTag((prev) => (prev === tag ? "" : tag))
                          }
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="profile-empty-vlogs">
              <p>Se încarcă vlogurile tale...</p>
            </div>
          ) : filteredMyVlogs.length > 0 ? (
            <div className="profile-vlogs-grid">
              {filteredMyVlogs.map((vlog) => (
                <article key={vlog.id} className="profile-vlog-card">
                  <div
                    className="profile-vlog-preview"
                    role="button"
                    tabIndex={0}
                    onClick={() => handleOpenVlog(vlog)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        handleOpenVlog(vlog)
                      }
                    }}
                    aria-label={`Deschide ${vlog.title}`}
                  >
                    {vlog.thumbnail && (
                      <img
                        src={vlog.thumbnail}
                        alt={vlog.title}
                        className="profile-vlog-thumb"
                      />
                    )}
                    <span className="profile-vlog-play" aria-hidden="true">
                      <PlayTriangleIcon size={36} />
                    </span>
                  </div>

                  <div className="profile-vlog-footer">
                    <div className="profile-vlog-info">
                      <button
                        type="button"
                        className="profile-vlog-title"
                        onClick={() => handleOpenVlog(vlog)}
                      >
                        {vlog.title}
                      </button>
                      <p className="profile-vlog-views">
                        <SmallPlayIcon size={9} />
                        <span>{vlog.views}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      className="profile-dots-btn"
                      onClick={() => setManageVlogId(vlog.id)}
                      aria-label={`Opțiuni pentru ${vlog.title}`}
                    >
                      <ThreeDotsIcon size={18} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="profile-empty-vlogs">
              <p>
                {myVlogs.length === 0
                  ? "Nu ai postat încă niciun vlog. Apasă pe Create Post pentru a adăuga primul tău vlog!"
                  : "Niciun vlog nu corespunde filtrului selectat."}
              </p>
            </div>
          )}
        </section>
      </div>

      {isCreateOpen && (
        <CreatePostModal
          user={user}
          onClose={() => setIsCreateOpen(false)}
          onCreateVlog={handleCreateVlog}
        />
      )}

      {manageVlog && (
        <ManageVlogModal
          key={manageVlog.id}
          vlog={manageVlog}
          onClose={() => setManageVlogId(null)}
          onUpdateVlog={handleUpdateVlog}
          onDeleteVlog={handleDeleteVlog}
          onPreviewVideo={handleOpenVlog}
        />
      )}

      {activeVlog && (
        <VlogModal
          key={activeVlog.id}
          vlog={activeVlog}
          user={user}
          isLiked={
            Array.isArray(activeVlog.likedBy) &&
            activeVlog.likedBy.includes(currentUserId)
          }
          onClose={() => setActiveVlogId(null)}
          onToggleLike={handleToggleLike}
          onAddComment={handleAddComment}
          onRequireAuth={() => setActiveVlogId(null)}
        />
      )}
    </div>
  )
}