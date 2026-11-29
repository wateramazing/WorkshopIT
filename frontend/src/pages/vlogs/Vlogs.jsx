import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import bgDecor from "../../assets/Group 218.png"
import VlogCard from "./VlogCard.jsx"
import VlogModal from "./VlogModal.jsx"
import { FilterFunnelIcon, SearchIcon } from "./VlogsIcons.jsx"
import { loadVlogs, saveVlogs } from "./vlogsData.js"
import "./Vlogs.css"

export default function VlogsPage({ user }) {
  const navigate = useNavigate()
  const [vlogs, setVlogs] = useState(() => loadVlogs())
  const [searchQuery, setSearchQuery] = useState("")
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [tagQuery, setTagQuery] = useState("")
  const [selectedTags, setSelectedTags] = useState([])
  const [activeVlogId, setActiveVlogId] = useState(null)

  const filterAnchorRef = useRef(null)
  const userKey = user ? user.email || user.fullName || "logged-user" : null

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
    if (!userKey) return false
    return Array.isArray(vlog.likedBy) && vlog.likedBy.includes(userKey)
  }

  function handleOpenVlog(vlog) {
    setVlogs((prev) => {
      const updated = prev.map((item) =>
        item.id === vlog.id ? { ...item, views: item.views + 1 } : item
      )
      saveVlogs(updated)
      return updated
    })
    setActiveVlogId(vlog.id)
  }

  function handleToggleLike(vlogId) {
    if (!user) {
      navigate("/login")
      return
    }

    setVlogs((prev) => {
      const updated = prev.map((item) => {
        if (item.id !== vlogId) return item
        const likedBy = Array.isArray(item.likedBy) ? item.likedBy : []
        const alreadyLiked = likedBy.includes(userKey)
        const nextLikedBy = alreadyLiked
          ? likedBy.filter((k) => k !== userKey)
          : [...likedBy, userKey]
        const nextLikes = Math.max(0, item.likes + (alreadyLiked ? -1 : 1))
        return {
          ...item,
          likes: nextLikes,
          likedBy: nextLikedBy
        }
      })
      saveVlogs(updated)
      return updated
    })
  }

  function handleAddComment(vlogId, text) {
    if (!user) {
      navigate("/login")
      return
    }

    const newComment = {
      id: `c-${Date.now()}`,
      author: user.fullName || user.email || "Influencer IT",
      createdAt: "Just now",
      text
    }

    setVlogs((prev) => {
      const updated = prev.map((item) => {
        if (item.id !== vlogId) return item
        const existingComments = Array.isArray(item.comments) ? item.comments : []
        return {
          ...item,
          comments: [newComment, ...existingComments]
        }
      })
      saveVlogs(updated)
      return updated
    })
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

          {filteredVlogs.length > 0 ? (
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
