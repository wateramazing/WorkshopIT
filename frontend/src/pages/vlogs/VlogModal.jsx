import { useEffect, useState } from "react"
import { getYouTubeEmbedUrl } from "./vlogsData.js"
import { CloseXIcon, PlayTriangleIcon, TurtleLikeIcon } from "./VlogsIcons.jsx"
import "./Vlogs.css"

export default function VlogModal({
  vlog,
  user,
  isLiked,
  onClose,
  onToggleLike,
  onAddComment,
  onRequireAuth
}) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [commentText, setCommentText] = useState("")
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose()
      }
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose])

  if (!vlog) return null

  const comments = Array.isArray(vlog.comments) ? vlog.comments : []

  function handleSubmitComment(e) {
    e.preventDefault()
    if (!user) {
      onRequireAuth()
      return
    }
    const trimmed = commentText.trim()
    if (!trimmed) return
    onAddComment(vlog.id, trimmed)
    setCommentText("")
  }

  return (
    <div
      className="vlog-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={vlog.title}
    >
      <div className="vlog-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="vlog-modal-close"
          onClick={onClose}
          aria-label="Închide modalul"
        >
          <CloseXIcon />
        </button>

        <div className="vlog-modal-player">
          {isPlaying ? (
            vlog.videoUrl ? (
              <video
                src={vlog.videoUrl}
                controls
                autoPlay
                className="vlog-modal-iframe"
              />
            ) : (
              <iframe
                src={getYouTubeEmbedUrl(vlog.youtubeId)}
                title={vlog.title}
                className="vlog-modal-iframe"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )
          ) : (
            <button
              type="button"
              className="vlog-modal-poster-btn"
              onClick={() => setIsPlaying(true)}
              aria-label={`Redă ${vlog.title}`}
            >
              {!imgError && vlog.thumbnail ? (
                <img
                  src={vlog.thumbnail}
                  alt={vlog.title}
                  className="vlog-modal-poster-img"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="vlog-thumb-fallback" />
              )}
              <span className="vlog-modal-play-icon" aria-hidden="true">
                <PlayTriangleIcon size={64} />
              </span>
            </button>
          )}
        </div>

        <div className="vlog-modal-header">
          <h2 className="vlog-modal-title">{vlog.title}</h2>

          <button
            type="button"
            className={`vlog-modal-like-btn ${isLiked ? "is-liked" : "is-unliked"}`}
            onClick={() => onToggleLike(vlog.id)}
            aria-label={isLiked ? "Scoate like-ul" : "Apreciază vlogul"}
          >
            <TurtleLikeIcon liked={isLiked} size={38} />
            <span>{vlog.likes}</span>
          </button>
        </div>

        <div className="vlog-modal-meta">
          <span>{vlog.views} views</span>
          <span>{vlog.createdAt}</span>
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
        </div>

        <p className="vlog-modal-description">{vlog.description}</p>

        <section className="vlog-comments-section">
          <h3 className="vlog-comments-heading">
            {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
          </h3>

          <form className="vlog-comment-form" onSubmit={handleSubmitComment}>
            <input
              type="text"
              placeholder="Leave a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="vlog-comment-input"
            />
            <button type="submit" className="vlog-comment-submit">
              Post
            </button>
          </form>

          {comments.length > 0 && (
            <ul className="vlog-comments-list">
              {comments.map((comment) => (
                <li key={comment.id} className="vlog-comment-item">
                  <div className="vlog-comment-meta">
                    <span className="vlog-comment-author">{comment.author}</span>
                    <span className="vlog-comment-time">{comment.createdAt}</span>
                  </div>
                  <p className="vlog-comment-text">{comment.text}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
