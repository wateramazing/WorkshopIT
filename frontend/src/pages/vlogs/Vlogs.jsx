import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import bgDecor from "../../assets/Group 218.png"
import VlogCard from "./VlogCard.jsx"
import VlogModal from "./VlogModal.jsx"
import { FilterFunnelIcon, SearchIcon } from "./VlogsIcons.jsx"
import {
  addVlogCommentInApi,
  fetchVlogsFromApi,
  incrementVlogViewInApi,
  toggleVlogLikeInApi,
} from "./vlogsData.js"
import "./Vlogs.css"

export default function VlogsPage({ user }) {
  const navigate = useNavigate()
  const [vlogs, setVlogs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [tagQuery, setTagQuery] = useState("")
  const [selectedTags, setSelectedTags] = useState([])
  const [activeVlogId, setActiveVlogId] = useState(null)

  const filterAnchorRef = useRef(null)
  const currentUserId = user ? String(user.id || user._id || "") : null

  // Încărcăm vlogurile din MongoDB când se deschide pagina
  useEffect(() => {
    let isMounted = true
    async function loadFromBackend() {
      try {
        setIsLoading(true)
        const data = await fetchVlogsFromApi()
        if (isMounted) {
          setVlogs(data)
        }
      } catch (error) {
        console.error("Eroare la preluarea vlogurilor:", error)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }
    loadFromBackend()
    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!isFilterOpen) return
    const handleClickOutside = (e) => {
      if (filterAnchorRef.current && !filterAnchorRef.current.contains(e.target)) {
        setIsFilterOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isFilterOpen])

  const availableTags = useMemo(() => {
    const tagSet = new Set()
    vlogs.forEach((v) => {
      v.tags?.forEach((t) => tagSet.add(t))
    })
    return Array.from(tagSet)
  }, [vlogs])

  const suggestedTags = useMemo(() => {
    const q = tagQuery.trim().toLowerCase()
    if (!q) return availableTags
    return availableTags.filter((tag) => tag.toLowerCase().includes(q))
  }, [availableTags, tagQuery])

  const filteredVlogs = useMemo(() => {
    const search = searchQuery.trim().toLowerCase()
    const tagSearch = tagQuery.trim().toLowerCase()

    return vlogs.filter((vlog) => {
      const matchesSearch =
        !search ||
        vlog.title.toLowerCase().includes(search) ||
        vlog.tags.some((tag) => tag.toLowerCase().includes(search))

      const matchesSelectedTags =
        selectedTags.length === 0 ||
        selectedTags.some((selected) =>
          vlog.tags.some((t) => t.toLowerCase() === selected.toLowerCase())
        )

      const matchesTagInput =
        !tagSearch ||
        vlog.tags.some((tag) => tag.toLowerCase().includes(tagSearch))

      return matchesSearch && matchesSelectedTags && matchesTagInput
    })
  }, [vlogs, searchQuery, selectedTags, tagQuery])

  const mostLikedVlogs = useMemo(() => {
    return [...vlogs].sort((a, b) => b.likes - a.likes)
  }, [vlogs])

  const activeVlog = useMemo(() => {
    if (!activeVlogId) return null
    return vlogs.find((v) => v.id === activeVlogId) || null
  }, [vlogs, activeVlogId])

  function isVlogLikedByUser(vlog) {
    if (!currentUserId) return false
    return Array.isArray(vlog.likedBy) && vlog.likedBy.includes(currentUserId)
  }

  async function handleOpenVlog(vlog) {
    setActiveVlogId(vlog.id)

    // Dacă este o postare demo locală, incrementăm doar în UI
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
    if (!user) {
      navigate("/login")
      return
    }

    if (String(vlogId).startsWith("demo-")) {
      setVlogs((prev) =>
        prev.map((item) => {
          if (item.id !== vlogId) return item
          const alreadyLiked = item.likedBy.includes(currentUserId)
          const nextLikedBy = alreadyLiked
            ? item.likedBy.filter((id) => id !== currentUserId)
            : [...item.likedBy, currentUserId]
          return {
            ...item,
            likes: nextLikedBy.length,
            likedBy: nextLikedBy,
          }
        })
      )
      return
    }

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
    if (!user) {
      navigate("/login")
      return
    }

    if (String(vlogId).startsWith("demo-")) {
      const newComment = {
        id: `c-${Date.now()}`,
        author: user.fullName || user.username || user.email || "Influencer IT",
        createdAt: "Just now",
        text,
      }
      setVlogs((prev) =>
        prev.map((item) =>
          item.id === vlogId
            ? { ...item, comments: [...item.comments, newComment] }
            : item
        )
      )
      return
    }

    try {
      const updatedVlog = await addVlogCommentInApi(vlogId, text)
      setVlogs((prev) =>
        prev.map((item) => (item.id === vlogId ? updatedVlog : item))
      )
    } catch (error) {
      console.error("Eroare la adăugarea comentariului:", error)
    }
  }

  function toggleTagSelection(tag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  function clearTagFilters() {
    setTagQuery("")
    setSelectedTags([])
  }

  const hasActiveTagFilter = selectedTags.length > 0 || tagQuery.trim().length > 0

  return (
    <div className="vlogs-page">
      <svg
        className="vlogs-bg-decor"
        viewBox="120 0 2052 1048"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        <image href={bgDecor} width="2172" height="1450" />
      </svg>

      <div className="vlogs-search-wrapper">
        <input
          type="text"
          className="vlogs-search-input"
          placeholder="Search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Caută vloguri după titlu sau tag-uri"
        />
        <span className="vlogs-search-icon" aria-hidden="true">
          <SearchIcon />
        </span>
      </div>

      <div className="vlogs-panels">
        <section className="vlogs-main-panel">
          <h1 className="vlogs-panel-title">VLOGURI IT</h1>

          <div className="vlogs-toolbar" ref={filterAnchorRef}>
            {hasActiveTagFilter && (
              <button
                type="button"
                className="vlogs-clear-filter-btn"
                onClick={clearTagFilters}
              >
                Reset filters
              </button>
            )}

            <button
              type="button"
              className={`vlogs-filter-btn ${isFilterOpen ? "is-open" : ""}`}
              onClick={() => setIsFilterOpen((prev) => !prev)}
              aria-expanded={isFilterOpen}
            >
              <FilterFunnelIcon />
              <span>Filters</span>
            </button>

            {isFilterOpen && (
              <div className="vlogs-filter-popover" role="region" aria-label="Filter by tags">
                <p className="vlogs-filter-title">FILTER BY TAGS</p>
                <input
                  type="text"
                  className="vlogs-filter-input"
                  placeholder="Search..."
                  value={tagQuery}
                  onChange={(e) => setTagQuery(e.target.value)}
                  autoFocus
                />

                {suggestedTags.length > 0 && (
                  <div className="vlogs-filter-suggestions">
                    {suggestedTags.map((tag) => {
                      const active = selectedTags.includes(tag)
                      return (
                        <button
                          key={tag}
                          type="button"
                          className={`vlogs-filter-chip ${active ? "is-selected" : ""}`}
                          onClick={() => toggleTagSelection(tag)}
                        >
                          {tag}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="vlogs-empty-state">
              <p>Se încarcă vlogurile din baza de date...</p>
            </div>
          ) : filteredVlogs.length > 0 ? (
            <div className="vlogs-grid">
              {filteredVlogs.map((vlog) => (
                <VlogCard
                  key={vlog.id}
                  vlog={vlog}
                  isLiked={isVlogLikedByUser(vlog)}
                  onOpen={handleOpenVlog}
                  onToggleLike={handleToggleLike}
                />
              ))}
            </div>
          ) : (
            <div className="vlogs-empty-state">
              <p>Nu am găsit niciun vlog pentru criteriile selectate.</p>
              <button
                type="button"
                className="vlogs-reset-all-btn"
                onClick={() => {
                  setSearchQuery("")
                  clearTagFilters()
                }}
              >
                Afișează toate vlogurile
              </button>
            </div>
          )}
        </section>

        <aside className="vlogs-liked-panel">
          <h2 className="vlogs-panel-title">MOST LIKED</h2>

          <div className="vlogs-liked-list">
            {mostLikedVlogs.map((vlog) => (
              <VlogCard
                key={`liked-${vlog.id}`}
                vlog={vlog}
                isLiked={isVlogLikedByUser(vlog)}
                onOpen={handleOpenVlog}
                onToggleLike={handleToggleLike}
              />
            ))}
          </div>
        </aside>
      </div>

      {activeVlog && (
        <VlogModal
          key={activeVlog.id}
          vlog={activeVlog}
          user={user}
          isLiked={isVlogLikedByUser(activeVlog)}
          onClose={() => setActiveVlogId(null)}
          onToggleLike={handleToggleLike}
          onAddComment={handleAddComment}
          onRequireAuth={() => {
            setActiveVlogId(null)
            navigate("/login")
          }}
        />
      )}
    </div>
  )
}