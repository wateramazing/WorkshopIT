import { useState } from "react"
import { PlayTriangleIcon, TurtleLikeIcon } from "./VlogsIcons.jsx"

export default function VlogCard({ vlog, isLiked, onOpen, onToggleLike }) {
  const [imgError, setImgError] = useState(false)

  return (
    <article className="vlog-card">
      <div
        className="vlog-thumb-wrapper"
        role="button"
        tabIndex={0}
        onClick={() => onOpen(vlog)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onOpen(vlog)
          }
        }}
        aria-label={`Deschide ${vlog.title}`}
      >
        {!imgError && vlog.thumbnail ? (
          <img
            src={vlog.thumbnail}
            alt={vlog.title}
            className="vlog-thumb-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="vlog-thumb-fallback" />
        )}
        <span className="vlog-play-overlay" aria-hidden="true">
          <PlayTriangleIcon size={42} />
        </span>
      </div>

      <div className="vlog-card-header">
        <button
          type="button"
          className="vlog-card-title"
          onClick={() => onOpen(vlog)}
        >
          {vlog.title}
        </button>

        <button
          type="button"
          className={`vlog-like-btn ${isLiked ? "is-liked" : "is-unliked"}`}
          onClick={() => onToggleLike(vlog.id)}
          aria-label={isLiked ? "Scoate like-ul" : "Apreciază vlogul"}
          title={isLiked ? "Apreciat" : "Dă like"}
        >
          <TurtleLikeIcon liked={isLiked} size={22} />
          <span>{vlog.likes}</span>
        </button>
      </div>

      <p className="vlog-card-views">{vlog.views} views</p>

      <div className="vlog-tags-row">
        <span className="vlog-tags-label">Tags:</span>
        <div className="vlog-tags-list">
          {vlog.tags.map((tag) => (
            <span key={tag} className="vlog-tag-badge">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}
