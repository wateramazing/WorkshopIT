import { useEffect, useRef, useState } from "react"
import { CloseXIcon } from "../vlogs/VlogsIcons.jsx"
import { PaperclipIcon } from "./ProfileIcons.jsx"

function extractYouTubeId(url) {
  if (!url) return null
  const trimmed = url.trim()
  const match =
    trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/) ||
    trimmed.match(/^([A-Za-z0-9_-]{11})$/)
  return match ? match[1] : null
}

function parseTags(rawTags) {
  return rawTags
    .split(/[,\s]+/)
    .map((t) => t.trim().replace(/^#/, ""))
    .filter(Boolean)
}

export default function CreatePostModal({ user, onClose, onCreateVlog }) {
  const [videoName, setVideoName] = useState("")
  const [description, setDescription] = useState("")
  const [tagsText, setTagsText] = useState("")
  const [videoLink, setVideoLink] = useState("")
  const [showLinkInput, setShowLinkInput] = useState(false)
  const [selectedFileName, setSelectedFileName] = useState("")
  const [localVideoUrl, setLocalVideoUrl] = useState("")
  const [localThumbUrl, setLocalThumbUrl] = useState("")
  const [error, setError] = useState("")

  const fileInputRef = useRef(null)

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

  function handleFileSelect(e) {
  const file = e.target.files?.[0]
  if (!file) return
  setError("")
  setSelectedFileName(file.name)

  // Helper to generate thumbnail from a video file
  const generateThumbnailFromVideo = (videoFile) => {
    return new Promise((resolve) => {
      const videoEl = document.createElement('video')
      videoEl.preload = 'metadata'
      videoEl.src = URL.createObjectURL(videoFile)
      videoEl.muted = true
      videoEl.onloadedmetadata = () => {
        // Seek to 0.5 seconds (or half duration if shorter)
        const seekTime = Math.min(0.5, videoEl.duration / 2)
        videoEl.currentTime = seekTime
      }
      videoEl.onseeked = () => {
        const canvas = document.createElement('canvas')
        canvas.width = videoEl.videoWidth
        canvas.height = videoEl.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height)
        // Resize to max width 640px while preserving aspect ratio
        const maxWidth = 640
        let targetWidth = canvas.width
        let targetHeight = canvas.height
        if (canvas.width > maxWidth) {
          targetWidth = maxWidth
          targetHeight = Math.round((maxWidth / canvas.width) * canvas.height)
        }
        const resizedCanvas = document.createElement('canvas')
        resizedCanvas.width = targetWidth
        resizedCanvas.height = targetHeight
        const rCtx = resizedCanvas.getContext('2d')
        rCtx.drawImage(canvas, 0, 0, targetWidth, targetHeight)
        const dataUrl = resizedCanvas.toDataURL('image/png')
        // Cleanup object URLs
        URL.revokeObjectURL(videoEl.src)
        resolve(dataUrl)
      }
      // Fallback in case video cannot be processed
      videoEl.onerror = () => resolve("")
    })
  }

  if (file.type.startsWith("image/")) {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLocalThumbUrl(reader.result)
        setLocalVideoUrl("")
      }
    }
    reader.readAsDataURL(file)
    return
  }

  if (file.type.startsWith("video/")) {
    // Small videos stored as data URL, larger as object URL
    if (file.size <= 1.8 * 1024 * 1024) {
      const reader = new FileReader()
      reader.onload = async () => {
        if (typeof reader.result === "string") {
          setLocalVideoUrl(reader.result)
          // Generate thumbnail from the data URL video (needs a Blob)
          const blob = new Blob([reader.result], { type: file.type })
          const thumb = await generateThumbnailFromVideo(blob)
          setLocalThumbUrl(thumb)
        }
      }
      reader.readAsDataURL(file)
    } else {
      const objUrl = URL.createObjectURL(file)
      setLocalVideoUrl(objUrl)
      // Generate thumbnail from object URL video
      generateThumbnailFromVideo(file).then((thumb) => setLocalThumbUrl(thumb))
    }
    return
  }
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError("")

    const trimmedTitle = videoName.trim()
    if (!trimmedTitle) {
      setError("Te rugăm să introduci numele vlogului!")
      return
    }

    const ytId = extractYouTubeId(videoLink)
    const directUrl = !ytId && videoLink.trim() ? videoLink.trim() : localVideoUrl || null
    const parsedTags = parseTags(tagsText)
    const thumbnail =
      localThumbUrl ||
      (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "")

    const newVlog = {
      id: `vlog-${Date.now()}`,
      title: trimmedTitle.toUpperCase(),
      youtubeId: ytId || (!directUrl ? "ysz5S6PUM-U" : null),
      videoUrl: directUrl,
      videoFileName: selectedFileName || "",
      thumbnail,
      views: 0,
      createdAt: "Just now",
      tags: parsedTags.length > 0 ? parsedTags : ["IT"],
      description: description.trim() || "Vlog postat din contul de influencer IT.",
      likes: 0,
      likedBy: [],
      comments: [],
      authorEmail: user.email,
      authorName: user.fullName || user.email
    }

    onCreateVlog(newVlog)
    onClose()
  }

  return (
    <div
      className="profile-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Create Post"
    >
      <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="profile-modal-close"
          onClick={onClose}
          aria-label="Închide"
        >
          <CloseXIcon />
        </button>

        <form className="profile-modal-grid" onSubmit={handleSubmit}>
          <div className="profile-upload-box">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,image/*"
              className="profile-hidden-input"
              onChange={handleFileSelect}
            />

            {localThumbUrl && (
              <img
                src={localThumbUrl}
                alt="Preview vlog"
                className="profile-upload-preview-img"
              />
            )}

            {!localThumbUrl && localVideoUrl && (
              <video
                src={localVideoUrl}
                className="profile-upload-preview-video"
                muted
                playsInline
              />
            )}

            <button
              type="button"
              className="profile-upload-pill"
              onClick={() => fileInputRef.current?.click()}
            >
              <PaperclipIcon size={17} />
              <span>{selectedFileName ? "Change file" : "Upload video"}</span>
            </button>

            {selectedFileName && (
              <p className="profile-upload-filename">{selectedFileName}</p>
            )}

            <button
              type="button"
              className="profile-link-toggle"
              onClick={() => setShowLinkInput((prev) => !prev)}
            >
              {showLinkInput ? "Ascunde link" : "sau link YouTube / MP4"}
            </button>

            {showLinkInput && (
              <input
                type="text"
                className="profile-upload-link-input"
                placeholder="https://youtube.com/watch?v=..."
                value={videoLink}
                onChange={(e) => setVideoLink(e.target.value)}
              />
            )}
          </div>

          <div className="profile-modal-fields">
            <div className="profile-inline-field">
              <label htmlFor="create-video-name">Video name:</label>
              <input
                id="create-video-name"
                type="text"
                value={videoName}
                onChange={(e) => setVideoName(e.target.value)}
              />
            </div>

            <div className="profile-inline-field">
              <label htmlFor="create-video-desc">Description:</label>
              <input
                id="create-video-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="profile-inline-field">
              <label htmlFor="create-video-tags">Tags:</label>
              <input
                id="create-video-tags"
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
              />
            </div>

            {error && <p className="profile-modal-error">{error}</p>}

            <div className="profile-modal-actions">
              <button type="submit" className="profile-dark-btn profile-post-btn">
                Post vlog
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
