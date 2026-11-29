import "./Footer.css"

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-socials">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#3B49DF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                </a>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="#3B49DF">
                        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                    </svg>
                </a>
                <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3B49DF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="5" width="20" height="14" rx="4" ry="4"></rect>
                        <polygon points="10 9 15 12 10 15 10 9" fill="#3B49DF"></polygon>
                    </svg>
                </a>
                <a href="https://twitch.tv" target="_blank" rel="noreferrer" aria-label="Twitch">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#3B49DF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9V7m5 4V7"></path>
                    </svg>
                </a>
            </div>
        </footer>
    )
}