import React, { useEffect, useRef, useState } from "react";
import {
  ExternalLink,
  ImagePlus,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  User,
} from "lucide-react";

import { portfolioData } from "../data/portfolio";
import { useSectionReveal } from "../hooks/useSectionReveal";

import "./Contact.css";

/* =========================================================
   PENGATURAN
   ---------------------------------------------------------
   CONTACT_PHOTO : foto di bawah daftar "Find Me". Taruh file di
                   public/images/contact-photo.jpg (rasio 4:3 paling pas).
                   Jika file belum ada, tampil kotak pengganti.
   AGO           : kata penutup waktu komentar ("1d ago").
                   Ganti "ago" menjadi "lalu" untuk bahasa Indonesia.

   KOMENTAR: saat ini disimpan di localStorage browser, jadi hanya
   terlihat di perangkat yang sama. Agar terlihat semua pengunjung,
   ganti loadComments() dan bagian setComments() dengan Supabase / Firebase.
========================================================= */
const CONTACT_PHOTO = "/images/contact-photo.jpg";
const AGO = "ago";

interface CommentItem {
  id: string;
  name: string;
  text: string;
  avatar?: string;
  createdAt: number;
}

const STORAGE_KEY = "portfolio-comments-v1";
const MAX_AVATAR_BYTES = 250 * 1024;
const MAX_COMMENT_LENGTH = 300;

const loadComments = (): CommentItem[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const timeAgo = (timestamp: number): string => {
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));

  if (seconds < 60) return "now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${AGO}`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ${AGO}`;

  return `${Math.floor(hours / 24)}d ${AGO}`;
};

/* =========================================================
   LOGO SOSIAL (SVG bawaan, tidak butuh library tambahan)
========================================================= */

const LinkedInLogo: React.FC = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" rx="10" fill="#0A66C2" />
    <path
      fill="#fff"
      d="M12.4 19h5.2v17h-5.2V19zm2.6-8.2a3 3 0 110 6 3 3 0 010-6zM21 19h5v2.3h.1c.7-1.3 2.4-2.7 5-2.7 5.3 0 6.3 3.5 6.3 8V36h-5.2v-8.2c0-2 0-4.4-2.7-4.4s-3.1 2.1-3.1 4.3V36H21V19z"
    />
  </svg>
);

const InstagramLogo: React.FC = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <defs>
      <linearGradient id="contact-ig" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#FEDA75" />
        <stop offset="0.3" stopColor="#FA7E1E" />
        <stop offset="0.55" stopColor="#D62976" />
        <stop offset="0.8" stopColor="#962FBF" />
        <stop offset="1" stopColor="#4F5BD5" />
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="12" fill="url(#contact-ig)" />
    <rect
      x="11.5"
      y="11.5"
      width="25"
      height="25"
      rx="7.5"
      fill="none"
      stroke="#fff"
      strokeWidth="3"
    />
    <circle cx="24" cy="24" r="6" fill="none" stroke="#fff" strokeWidth="3" />
    <circle cx="31" cy="17" r="1.9" fill="#fff" />
  </svg>
);

const GitHubLogo: React.FC = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#181717"
      d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
    />
  </svg>
);

const TIKTOK_NOTE =
  "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z";

const TikTokLogo: React.FC = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" rx="10" fill="#000" />
    <g transform="translate(13 12.5) scale(0.92)">
      <path fill="#25F4EE" transform="translate(-0.8 -0.8)" d={TIKTOK_NOTE} />
      <path fill="#FE2C55" transform="translate(0.8 0.8)" d={TIKTOK_NOTE} />
      <path fill="#fff" d={TIKTOK_NOTE} />
    </g>
  </svg>
);

const MailLogo: React.FC = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" rx="12" fill="#2f62ea" />
    <rect
      x="11"
      y="14"
      width="26"
      height="20"
      rx="3.5"
      fill="none"
      stroke="#fff"
      strokeWidth="2.6"
    />
    <path
      d="M12 17l12 9 12-9"
      fill="none"
      stroke="#fff"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LOGOS: Record<string, React.FC> = {
  linkedin: LinkedInLogo,
  instagram: InstagramLogo,
  github: GitHubLogo,
  tiktok: TikTokLogo,
  email: MailLogo,
};

// Avatar bawaan: lingkaran dengan ikon orang (seperti referensi).
const AvatarIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="10" r="3.2" />
    <path d="M5.8 18.4c1.3-2.2 3.5-3.4 6.2-3.4s4.9 1.2 6.2 3.4" />
  </svg>
);

export const Contact: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useSectionReveal(sectionRef);

  const { contact } = portfolioData;

  // ---------- Form pesan ----------

  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [photoMissing, setPhotoMissing] = useState(false);

  const handleSend = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const subject = `Pesan dari ${form.name}`;
    const body = `${form.message}\n\n— ${form.name} (${form.email})`;

    window.location.href = `mailto:${contact.emailAddress}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;

    setSent(true);
    setForm({ name: "", email: "", message: "" });
    window.setTimeout(() => setSent(false), 3500);
  };

  // ---------- Komentar ----------

  const [comments, setComments] = useState<CommentItem[]>(() =>
    typeof window === "undefined" ? [] : loadComments(),
  );
  const [commentName, setCommentName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [avatar, setAvatar] = useState<string | undefined>();
  const [avatarName, setAvatarName] = useState("");
  const [avatarError, setAvatarError] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
    } catch {
      // Penyimpanan penuh / diblokir: abaikan.
    }
  }, [comments]);

  const handleAvatar = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    setAvatarError("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarError("File harus berupa gambar.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Ukuran foto maksimal 250 KB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setAvatar(typeof reader.result === "string" ? reader.result : undefined);
      setAvatarName(file.name);
    };

    reader.readAsDataURL(file);
  };

  const handleComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = commentText.trim();
    if (!text) return;

    const item: CommentItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: commentName.trim() || "anonim",
      text,
      avatar,
      createdAt: Date.now(),
    };

    setComments((previous) => [item, ...previous]);

    setCommentName("");
    setCommentText("");
    setAvatar(undefined);
    setAvatarName("");

    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="section contact contact--light"
      aria-labelledby="contact-heading"
    >
      <div className="contact__container">
        <header className="contact__header" data-reveal>
          <h2 id="contact-heading">Hubungi Saya</h2>
        </header>

        <div className="contact__layout">
          {/* ===== KIRI: form pesan + Find Me + foto ===== */}
          <div className="contact__card contact__card--info">
            <h3 className="contact__heading-blue">Hubungi</h3>

            <p className="contact__lead">
              Ada yang mau didiskusikan? Langsung kirim pesan aja ya..!
            </p>

            <form className="contact__form" onSubmit={handleSend}>
              <label className="contact__field">
                <User size={24} aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Nama Anda"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </label>

              <label className="contact__field">
                <Mail size={24} aria-hidden="true" />
                <input
                  type="email"
                  placeholder="Email Anda"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </label>

              <label className="contact__field contact__field--area">
                <MessageSquare size={24} aria-hidden="true" />
                <textarea
                  placeholder="Pesan Anda"
                  rows={5}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  required
                />
              </label>

              <button type="submit" className="contact__submit">
                <Send size={22} aria-hidden="true" />
                <span>Kirim Pesan</span>
              </button>

              {sent && (
                <p className="contact__sent" role="status">
                  Membuka aplikasi email kamu...
                </p>
              )}
            </form>

            <div className="contact__divider" />

            <h3 className="contact__find-title">Find Me</h3>

            <ul className="contact__socials" aria-label="Sosial media">
              {contact.socials.map((social) => {
                const id = String(social.id);
                const Logo = LOGOS[id];
                const isMail = id === "email";
                const isLinkedIn = id === "linkedin";

                const title = isLinkedIn ? "Let's Connect" : social.label;
                const subtitle = isLinkedIn ? "on LinkedIn" : social.handle;

                return (
                  <li key={id}>
                    <a
                      href={social.href}
                      target={isMail ? undefined : "_blank"}
                      rel={isMail ? undefined : "noopener noreferrer"}
                      className="contact__social"
                    >
                      <span className={`contact__badge contact__badge--${id}`}>
                        {Logo ? <Logo /> : <ExternalLink size={24} />}
                      </span>

                      <span className="contact__social-text">
                        <span className="contact__social-label">{title}</span>
                        <span className="contact__social-handle">
                          {subtitle}
                        </span>
                      </span>

                      <ExternalLink
                        size={22}
                        className="contact__social-arrow"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                );
              })}
            </ul>

            <figure className="contact__photo">
              {photoMissing ? (
                <div className="contact__photo-empty" aria-hidden="true">
                  <User size={44} />
                  <span>public/images/contact-photo.jpg</span>
                </div>
              ) : (
                <img
                  src={CONTACT_PHOTO}
                  alt="Foto profil"
                  loading="lazy"
                  draggable={false}
                  onError={() => setPhotoMissing(true)}
                />
              )}
            </figure>
          </div>

          {/* ===== KANAN: tulis komentar + daftar komentar ===== */}
          <div className="contact__card contact__card--comments" data-reveal>
            <div className="contact__comments-head">
              <span className="contact__icon-box" aria-hidden="true">
                <MessageCircle size={30} />
              </span>
              <h3>Tulis Komentar</h3>
            </div>

            <form className="contact__comment-form" onSubmit={handleComment}>
              <label className="contact__label" htmlFor="comment-name">
                Nama
              </label>
              <input
                id="comment-name"
                className="contact__input"
                type="text"
                placeholder="Masukkan nama kamu"
                value={commentName}
                onChange={(e) => setCommentName(e.target.value)}
                maxLength={40}
              />

              <label className="contact__label" htmlFor="comment-text">
                Komentar
              </label>
              <textarea
                id="comment-text"
                className="contact__input contact__input--area"
                placeholder="Tulis komentar kamu di sini..."
                rows={4}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                maxLength={MAX_COMMENT_LENGTH}
                required
              />

              <span className="contact__label">
                Foto Profil <small>(opsional)</small>
              </span>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="contact__file"
                onChange={handleAvatar}
                tabIndex={-1}
              />

              <button
                type="button"
                className="contact__upload"
                onClick={() => fileRef.current?.click()}
              >
                <ImagePlus size={24} aria-hidden="true" />
                <span>{avatarName || "Choose Profile Photo"}</span>
              </button>

              {avatarError && (
                <p className="contact__error" role="alert">
                  {avatarError}
                </p>
              )}

              <button type="submit" className="contact__submit">
                <Send size={22} aria-hidden="true" />
                <span>Kirim Komentar</span>
              </button>
            </form>

            <div className="contact__divider" />

            <div className="contact__comments-head contact__comments-head--list">
              <span className="contact__icon-box" aria-hidden="true">
                <MessageCircle size={30} />
              </span>
              <h3>
                Komentar{" "}
                <span className="contact__count">({comments.length})</span>
              </h3>
            </div>

            <ul className="contact__comment-list" aria-live="polite">
              {comments.length === 0 && (
                <li className="contact__empty">
                  Belum ada komentar. Jadilah yang pertama!
                </li>
              )}

              {comments.map((item) => (
                <li key={item.id} className="contact__comment">
                  <span className="contact__avatar" aria-hidden="true">
                    {item.avatar ? (
                      <img src={item.avatar} alt="" />
                    ) : (
                      <AvatarIcon />
                    )}
                  </span>

                  <div className="contact__comment-body">
                    <div className="contact__comment-top">
                      <strong>{item.name}</strong>
                      <time>{timeAgo(item.createdAt)}</time>
                    </div>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
