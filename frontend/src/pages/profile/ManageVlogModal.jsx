import { useEffect, useState } from "react"
import { CloseXIcon, PlayTriangleIcon } from "../vlogs/VlogsIcons.jsx"

function parseTags(rawTags) {
  return rawTags
    .split(/[,\s]+/)
    .map((t) => t.trim().replace(/^#/, ""))
    .filter(Boolean)
}

export default function ManageVlogModal({
  vlog,
  onClose,
  onUpdateVlog,
  onDeleteVlog,
  onPreviewVideo
}) {
  const [videoName, setVideoName] = useState(vlog.title || "")
  const [description, setDescription] = useState(vlog.description || "")
  const [tagsText, setTagsText] = useState((vlog.tags || []).join(", "))

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose])

  function commitUpdate(nextName, nextDesc, nextTags) {
    const parsedTags = parseTags(nextTags)
    onUpdateVlog(vlog.id, {
      title: nextName.trim() ? nextName.trim().toUpperCase() : vlog.title,
      description: nextDesc,
      tags: parsedTags.length > 0 ? parsedTags : ["NONE"]
    })
  }

  function handleNameChange(e) {
    const val = e.target.value
    setVideoName(val)
    commitUpdate(val, description, tagsText)
  }

  function handleDescChange(e) {
    const val = e.target.value
    setDescription(val)
    commitUpdate(videoName, val, tagsText)
  }

  function handleTagsChange(e) {
    const val = e.target.value
    setTagsText(val)
    commitUpdate(videoName, description, val)
  }

  return (
    <div
      className="profile-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Gestionează ${vlog.title}`}
    >
      <div
        className="profile-modal-card profile-manage-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="profile-modal-close"
          onClick={onClose}
          aria-label="Închide"
        >
          <CloseXIcon />
        </button>

        <div className="profile-manage-top">
          <button
            type="button"
            className="profile-manage-preview"
            onClick={() => {
              onClose()
              onPreviewVideo(vlog)
            }}
            aria-label={`Redă ${vlog.title}`}
          >
            {vlog.thumbnail && (
              <img
                src={vlog.thumbnail}
                alt={vlog.title}
                className="profile-manage-thumb"
              />
            )}
            <span className="profile-manage-play">
              <PlayTriangleIcon size={40} />
            </span>
          </button>

          <div className="profile-modal-fields">
            <div className="profile-inline-field">
              <label htmlFor="manage-video-name">Video name:</label>
              <input
                id="manage-video-name"
                type="text"
                value={videoName}
                onChange={handleNameChange}
              />
            </div>

            <div className="profile-inline-field">
              <label htmlFor="manage-video-desc">Description:</label>
              <input
                id="manage-video-desc"
                type="text"
                value={description}
                onChange={handleDescChange}
              />
            </div>

            <div className="profile-inline-field">
              <label htmlFor="manage-video-tags">Tags:</label>
              <input
                id="manage-video-tags"
                type="text"
                value={tagsText}
                onChange={handleTagsChange}
              />
            </div>
          </div>
        </div>

        <div className="profile-manage-footer">
          <button
            type="button"
            className="profile-dark-btn profile-delete-btn"
            onClick={() => {
              onDeleteVlog(vlog.id)
              onClose()
            }}
          >
            Delete video
          </button>
        </div>
      </div>
    </div>
  )
}
