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
  const [selectedVideoFile, setSelectedVideoFile] = useState(null)
  const [localVideoUrl, setLocalVideoUrl] = useState("")
  const [localThumbUrl, setLocalThumbUrl] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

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

    const generateThumbnailFromVideo = (videoFile) => {
      return new Promise((resolve) => {
        const videoEl = document.createElement("video")
        videoEl.preload = "metadata"
        videoEl.src = URL.createObjectURL(videoFile)
        videoEl.muted = true
        videoEl.onloadedmetadata = () => {
          const seekTime = Math.min(0.5, videoEl.duration / 2)
          videoEl.currentTime = seekTime
        }
        videoEl.onseeked = () => {
          const canvas = document.createElement("canvas")
          canvas.width = videoEl.videoWidth
          canvas.height = videoEl.videoHeight
          const ctx = canvas.getContext("2d")
          ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height)

          const maxWidth = 640
          let targetWidth = canvas.width
          let targetHeight = canvas.height
          if (canvas.width > maxWidth) {
            targetWidth = maxWidth
            targetHeight = Math.round((maxWidth / canvas.width) * canvas.height)
          }
          const resizedCanvas = document.createElement("canvas")
          resizedCanvas.width = targetWidth
          resizedCanvas.height = targetHeight
          const rCtx = resizedCanvas.getContext("2d")
          rCtx.drawImage(canvas, 0, 0, targetWidth, targetHeight)
          const dataUrl = resizedCanvas.toDataURL("image/png")

          URL.revokeObjectURL(videoEl.src)
          resolve(dataUrl)
        }
        videoEl.onerror = () => resolve("")
      })
    }

    if (file.type.startsWith("image/")) {
      setSelectedVideoFile(null)
      setLocalVideoUrl("")
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setLocalThumbUrl(reader.result)
        }
      }
      reader.readAsDataURL(file)
      return
    }

    if (file.type.startsWith("video/")) {
      setSelectedVideoFile(file)
      const objUrl = URL.createObjectURL(file)
      setLocalVideoUrl(objUrl)
      generateThumbnailFromVideo(file).then((thumb) => setLocalThumbUrl(thumb))
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")

    const trimmedTitle = videoName.trim()
    if (!trimmedTitle) {
      setError("Te rugăm să introduci numele vlogului!")
      return
    }

    const ytId = extractYouTubeId(videoLink)
    if (!selectedVideoFile && !videoLink.trim()) {
      setError("Te rugăm să încarci un fișier video sau să introduci un link YouTube!")
      return
    }

    try {
      setIsSubmitting(true)

      let uploadedVideoUrl = null

      if (selectedVideoFile) {
        const formData = new FormData()
        formData.append("video", selectedVideoFile)

        const token = localStorage.getItem("token")
        const uploadRes = await fetch("http://localhost:6969/api/vlogs/upload", {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        })

        // AICI este bucata actualizată care verifică răspunsul înainte de JSON.parse
        const uploadText = await uploadRes.text()
        let uploadData = {}
        try {
          uploadData = JSON.parse(uploadText)
        } catch {
          throw new Error(
            uploadRes.status === 404
              ? "Ruta /api/vlogs/upload lipsește din backend! Salvează vlogRoutes.js și repornește serverul."
              : "Serverul a returnat un răspuns invalid la încărcarea videoclipului."
          )
        }

        if (!uploadRes.ok) {
          throw new Error(uploadData.message || "Eroare la încărcarea fișierului video.")
        }
        uploadedVideoUrl = uploadData.videoUrl
      }

      const directUrl = uploadedVideoUrl || (!ytId && videoLink.trim() ? videoLink.trim() : null)
      const parsedTags = parseTags(tagsText)
      const thumbnail =
        localThumbUrl ||
        (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "")

      const vlogPayload = {
        title: trimmedTitle.toUpperCase(),
        youtubeId: ytId || null,
        videoUrl: directUrl,
        thumbnail,
        tags: parsedTags.length > 0 ? parsedTags : ["IT"],
        description: description.trim() || "Vlog postat din contul de influencer IT.",
      }

      await onCreateVlog(vlogPayload)
      onClose()
    } catch (err) {
      setError(err.message || "Nu s-a putut publica vlogul. Verifică dacă ești logat!")
    } finally {
      setIsSubmitting(false)
    }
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

        <form className="profile-modal-grid" onSubmit={handleSubmit} autoComplete="off">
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
              <button
                type="submit"
                className="profile-dark-btn profile-post-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Se încarcă videoclipul..." : "Post vlog"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}