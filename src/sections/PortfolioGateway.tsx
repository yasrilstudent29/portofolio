import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import {
  Award,
  Code2,
  FileBadge,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { PhotoTunnel } from "../components/PhotoTunnel";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { portfolioData } from "../data/portfolio";

import "./PortfolioGateway.css";

gsap.registerPlugin(ScrollTrigger);

type GalleryCategory = "projects" | "certificates" | "awards";

interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  description: string;
  image?: string;
  imageAlt: string;
  stack: string[];
  links: { label: string; url: string }[];
  isPlaceholder?: boolean;
}

type GalleryData = Record<GalleryCategory, GalleryItem[]>;

// Bersihkan daftar link: buang yang kosong.
const buildLinks = (
  entries: [label: string, url?: string][],
): { label: string; url: string }[] =>
  entries
    .map(([label, url]) => ({ label, url: url?.trim() ?? "" }))
    .filter((entry) => entry.url.length > 0);

/* =========================================================
   PENGATURAN ZOOM
   ---------------------------------------------------------
   Kursor HANYA memilih huruf (huruf terdekat dari kursor, jadi
   kursor di luar teks tetap bekerja). Zoom selalu masuk ke satu
   titik anchor milik huruf terpilih.

   hold         : bagian awal scroll (0 - 1) di mana teks diam.
   zoomEnd      : zoom selesai di titik ini; veil putih baru muncul
                  SETELAH ini.
   strokeWidth  : perkiraan tebal goresan huruf (em).
   safety       : pengali zoom maksimum. Naikkan jika layar belum
                  benar-benar penuh sebelum putih.
   tilt         : kemiringan teks (derajat) saat zoom.
   follow       : kehalusan perpindahan titik zoom antar huruf.
   scrollLength : panjang scroll (kelipatan tinggi layar).
   switchBias   : makin kecil = makin "malas" ganti huruf (anti-kedip).
   anchors      : titik zoom tiap huruf [x, y] sebagai pecahan
                  lebar/tinggi huruf. Taruh di goresan huruf.
========================================================= */
const PORTAL = {
  hold: 0.12,
  zoomEnd: 0.92,
  strokeWidth: 0.19,
  safety: 2.2,
  tilt: -7,
  follow: 0.14,
  scrollLength: 3,
  switchBias: 0.8,

  anchors: {
    P: [0.22, 0.5],
    O: [0.15, 0.5],
    R: [0.22, 0.5],
    T: [0.5, 0.6],
    F: [0.22, 0.5],
    L: [0.22, 0.5],
    I: [0.5, 0.5],
  } as Record<string, [number, number]>,
};

const LETTERS = "PORTOFOLIO".split("");

/* =========================================================
   PENGATURAN SLIDER GALERI
   ---------------------------------------------------------
   dragThreshold : jarak (px) sebelum gerakan dianggap geser,
                   bukan klik.
   throw         : seberapa jauh slider "meluncur" setelah dilepas
                   (ms * kecepatan). Naikkan = meluncur lebih jauh.
   maxJump       : maksimal berapa kartu yang boleh dilewati
                   dalam sekali lempar.
   rubber        : kekenyalan di ujung (0.35 = cukup kenyal).
   tiltX / tiltY : kemiringan 3D kartu saat kursor menyentuh.
========================================================= */
const SLIDER = {
  dragThreshold: 6,
  throw: 350,
  maxJump: 2,
  rubber: 0.35,
  tiltX: 8,
  tiltY: 10,
};

/* =========================================================
   MODAL DETAIL
   ---------------------------------------------------------
   Muncul saat tombol "Details" diklik. Ditutup dengan tombol X,
   klik area gelap, atau tombol Esc.
========================================================= */

interface DetailModalProps {
  item: GalleryItem;
  category: GalleryCategory;
  onClose: () => void;
}

const DetailModal: React.FC<DetailModalProps> = ({
  item,
  category,
  onClose,
}) => {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const closingRef = useRef(false);

  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;

    const backdrop = backdropRef.current;
    const panel = panelRef.current;

    if (reduce || !backdrop || !panel) {
      onClose();
      return;
    }

    gsap.to(panel, {
      y: 30,
      scale: 0.96,
      autoAlpha: 0,
      duration: 0.28,
      ease: "power2.in",
    });

    gsap.to(backdrop, {
      autoAlpha: 0,
      duration: 0.3,
      ease: "power1.in",
      onComplete: onClose,
    });
  }, [onClose, reduce]);

  // Animasi masuk.
  useLayoutEffect(() => {
    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    if (!backdrop || !panel || reduce) return;

    const tl = gsap.timeline();

    tl.fromTo(
      backdrop,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.3, ease: "power1.out" },
      0,
    ).fromTo(
      panel,
      { y: 50, scale: 0.94, autoAlpha: 0 },
      { y: 0, scale: 1, autoAlpha: 1, duration: 0.55, ease: "power3.out" },
      0.05,
    );

    return () => {
      tl.kill();
    };
  }, [reduce]);

  // Esc, kunci scroll halaman, dan fokus.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;

    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [close]);

  const meta = [item.subtitle, item.date].filter(Boolean).join(" • ");

  return createPortal(
    <div
      ref={backdropRef}
      className="showcase-modal"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        ref={panelRef}
        className="showcase-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
      >
        <button
          ref={closeRef}
          type="button"
          className="showcase-modal__close"
          onClick={close}
          aria-label="Close details"
        >
          <X size={20} />
        </button>

        <div className="showcase-modal__image">
          {item.image ? (
            <img src={item.image} alt={item.imageAlt} draggable={false} />
          ) : (
            <div className="showcase__image-placeholder">
              {category === "projects" && <Code2 size={44} />}
              {category === "certificates" && <FileBadge size={44} />}
              {category === "awards" && <Award size={44} />}
            </div>
          )}
        </div>

        <div className="showcase-modal__body">
          {meta && <span className="showcase-modal__meta">{meta}</span>}

          <h3 className="showcase-modal__title">{item.title}</h3>

          {item.description && (
            <p className="showcase-modal__desc">{item.description}</p>
          )}

          {item.stack.length > 0 && (
            <ul className="showcase-modal__stack" aria-label="Technology stack">
              {item.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          )}

          <div className="showcase-modal__actions">
            {item.links.length > 0 ? (
              item.links.map((link, i) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    i === 0
                      ? "showcase-modal__btn showcase-modal__btn--primary"
                      : "showcase-modal__btn"
                  }
                >
                  <span>{link.label}</span>
                  <ArrowUpRight size={18} />
                </a>
              ))
            ) : (
              <span className="showcase-modal__nolink">
                Link belum ditambahkan.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export const PortfolioGateway: React.FC = () => {
  const transitionRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const eyebrowRef = useRef<HTMLParagraphElement | null>(null);
  const hintRef = useRef<HTMLParagraphElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const showcaseRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideApi = useRef<{ go: (dir: number) => void }>({ go: () => {} });
  const hasMounted = useRef(false);

  const [activeCategory, setActiveCategory] =
    useState<GalleryCategory>("projects");

  const [edge, setEdge] = useState({ start: true, end: false });

  const [modalItem, setModalItem] = useState<GalleryItem | null>(null);
  const closeModal = useCallback(() => setModalItem(null), []);

  // =========================================
  // NORMALIZE PORTFOLIO DATA
  // =========================================

  const galleryData = useMemo<GalleryData>(
    () => ({
      projects: portfolioData.projects.items.map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.category,
        date: item.year,
        description: item.description,
        image: item.image || undefined,
        imageAlt: item.imageAlt || item.title,
        stack: item.stack ?? [],
        links: buildLinks([
          ["Live Demo", item.liveUrl],
          ["Source Code", item.sourceUrl],
        ]),
        isPlaceholder: item.isPlaceholder,
      })),

      certificates: portfolioData.certificates.items.map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.issuer,
        date: item.date,
        description: `${item.title} — issued by ${item.issuer}.`,
        image: item.image || undefined,
        imageAlt: item.imageAlt || item.title,
        stack: [],
        links: buildLinks([["Verify Credential", item.verificationUrl]]),
      })),

      awards: portfolioData.awards.items.map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.issuer,
        date: item.date,
        description: item.description,
        image: item.image || undefined,
        imageAlt: item.imageAlt || item.title,
        stack: [],
        links: buildLinks([["Verify Award", item.verificationUrl]]),
        isPlaceholder: item.isPlaceholder,
      })),
    }),
    [],
  );

  const activeItems = galleryData[activeCategory];

  // =========================================
  // CINEMATIC TRANSITION — ZOOM KE HURUF TERPILIH
  // =========================================

  useLayoutEffect(() => {
    const stage = transitionRef.current;
    const title = titleRef.current;
    const veil = veilRef.current;
    const letterEls = letterRefs.current.filter(Boolean) as HTMLSpanElement[];

    const fades = [eyebrowRef.current, hintRef.current].filter(
      Boolean,
    ) as HTMLElement[];

    if (!stage || !title || !veil || !letterEls.length) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) return;

    const tiltEase = gsap.parseEase("power2.out");

    const clamp = (value: number, min: number, max: number) =>
      Math.min(Math.max(value, min), max);

    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    };

    const progress = { value: 0 };

    const geo = { cx: 0, cy: 0, maxScale: 30 };

    // Pusat judul pada posisi diam, tanpa translasi (koordinat stage).
    const base = { centerX: 0, centerY: 0 };

    // State transformasi judul. x / y = translasi GSAP (origin = pusat judul).
    const view = { s: 1, rot: 0, x: 0, y: 0 };

    // Posisi tiap huruf pada layout diam (koordinat stage, tanpa transform).
    const letters: { ax: number; ay: number; cx: number; cy: number }[] = [];
    let selected = LETTERS.length - 1; // default: huruf O terakhir

    const pointerClient = { x: 0, y: 0 };
    const focus = { x: 0, y: 0 };
    let hasPointer = false;
    let focusReady = false;

    const onPointer = (event: PointerEvent) => {
      pointerClient.x = event.clientX;
      pointerClient.y = event.clientY;
      hasPointer = true;
    };

    const resetView = () => {
      view.s = 1;
      view.rot = 0;
      view.x = geo.cx;
      view.y = geo.cy;
    };

    const measure = () => {
      const fontSize = parseFloat(getComputedStyle(title).fontSize) || 200;

      base.centerX = title.offsetLeft + title.offsetWidth / 2;
      base.centerY = title.offsetTop + title.offsetHeight / 2;

      geo.cx = stage.offsetWidth / 2 - base.centerX;
      geo.cy = stage.offsetHeight / 2 - base.centerY;

      geo.maxScale =
        (Math.hypot(stage.offsetWidth, stage.offsetHeight) /
          (PORTAL.strokeWidth * fontSize)) *
        PORTAL.safety;

      letters.length = 0;
      letterEls.forEach((el, i) => {
        const ls = parseFloat(getComputedStyle(el).letterSpacing) || 0;
        const w = Math.max(el.offsetWidth - ls, 1);
        const h = el.offsetHeight;
        const left = title.offsetLeft + el.offsetLeft;
        const top = title.offsetTop + el.offsetTop;
        const [fx, fy] = PORTAL.anchors[LETTERS[i]] ?? [0.5, 0.5];

        letters.push({
          ax: left + fx * w,
          ay: top + fy * h,
          cx: left + w / 2,
          cy: top + h / 2,
        });
      });

      if (!focusReady) {
        focus.x = letters[selected].ax + geo.cx;
        focus.y = letters[selected].ay + geo.cy;
        focusReady = true;
      }
    };

    // Posisi layar saat ini dari sebuah titik di layout diam.
    const project = (px: number, py: number) => {
      const dx = px - base.centerX;
      const dy = py - base.centerY;
      const cos = Math.cos(view.rot);
      const sin = Math.sin(view.rot);

      return {
        x: base.centerX + view.x + view.s * (dx * cos - dy * sin),
        y: base.centerY + view.y + view.s * (dx * sin + dy * cos),
      };
    };

    // Kursor hanya MEMILIH huruf (yang terdekat). Titik zoom = anchor huruf itu.
    const tick = () => {
      if (hasPointer) {
        const rect = stage.getBoundingClientRect();
        const mx = pointerClient.x - rect.left;
        const my = pointerClient.y - rect.top;

        let nearest = selected;
        let nearestD = Infinity;

        letters.forEach((l, i) => {
          const p = project(l.cx, l.cy);
          const d = Math.hypot(p.x - mx, p.y - my);
          if (d < nearestD) {
            nearestD = d;
            nearest = i;
          }
        });

        if (nearest !== selected) {
          const cur = project(letters[selected].cx, letters[selected].cy);
          const curD = Math.hypot(cur.x - mx, cur.y - my);
          if (nearestD < curD * PORTAL.switchBias) selected = nearest;
        }
      }

      const target = project(letters[selected].ax, letters[selected].ay);
      focus.x += (target.x - focus.x) * PORTAL.follow;
      focus.y += (target.y - focus.y) * PORTAL.follow;
    };

    // Zoom bertahap di sekitar titik anchor: titik itu tetap diam di layar,
    // sedangkan huruf membesar.
    const render = () => {
      const q = Math.max(0, (progress.value - PORTAL.hold) / (1 - PORTAL.hold));

      if (q <= 0) {
        resetView();
      } else {
        const targetScale = Math.pow(geo.maxScale, q);

        const targetRot =
          (PORTAL.tilt * tiltEase(Math.min(q / 0.85, 1)) * Math.PI) / 180;

        const ds = targetScale / view.s;
        const dr = targetRot - view.rot;

        const cos = Math.cos(dr);
        const sin = Math.sin(dr);

        const rx = base.centerX + view.x - focus.x;
        const ry = base.centerY + view.y - focus.y;

        view.x = focus.x + ds * (rx * cos - ry * sin) - base.centerX;
        view.y = focus.y + ds * (rx * sin + ry * cos) - base.centerY;

        view.s = targetScale;
        view.rot = targetRot;
      }

      const settle = smoothstep(1, 1.8, view.s);

      gsap.set(title, {
        scale: view.s,
        rotation: (view.rot * 180) / Math.PI,
        x: geo.cx + (view.x - geo.cx) * settle,
        y: geo.cy + (view.y - geo.cy) * settle,
      });
    };

    const ctx = gsap.context(() => {
      gsap.set(title, { transformOrigin: "50% 50%" });

      measure();
      resetView();
      render();

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${window.innerHeight * PORTAL.scrollLength}`,
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: () => {
            measure();
            resetView();
            render();
          },
        },
      });

      // Zoom ke huruf terpilih, selesai di zoomEnd.
      timeline.to(
        progress,
        { value: 1, ease: "none", duration: PORTAL.zoomEnd, onUpdate: render },
        0,
      );

      // Teks kecil memudar saat zoom mulai.
      timeline.to(
        fades,
        { autoAlpha: 0, duration: 0.1, ease: "none" },
        PORTAL.hold * PORTAL.zoomEnd,
      );

      // Veil putih hanya muncul SETELAH zoom selesai (layar sudah putih
      // oleh huruf), lalu cepat menutup sisa celah.
      timeline.to(
        veil,
        { opacity: 1, duration: 0.04, ease: "none" },
        PORTAL.zoomEnd,
      );
    }, stage);

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });

    gsap.ticker.add(tick);

    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      gsap.ticker.remove(tick);

      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);

      ctx.revert();

      gsap.set(title, { clearProps: "transform" });
    };
  }, []);

  // =========================================
  // KEMUNCULAN SECTION PUTIH (CEPAT)
  // =========================================

  useLayoutEffect(() => {
    const section = showcaseRef.current;
    if (!section) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".showcase__header, .showcase__tabs, .showcase__slider, .showcase__empty",
        { autoAlpha: 0, y: 40 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.08,
          clearProps: "opacity,visibility,transform",
          scrollTrigger: {
            trigger: section,
            start: "top 92%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, []);

  // =========================================
  // SLIDER GALERI — DRAG + INERSIA + SNAP
  // =========================================

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const slides = Array.from(
      track.querySelectorAll<HTMLElement>(".showcase__slide"),
    );
    if (!slides.length) return;

    const cards = slides.map(
      (s) => s.querySelector(".showcase__card") as HTMLElement,
    );
    const medias = slides.map((s) =>
      s.querySelector<HTMLElement>(".showcase__card-media"),
    );

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const clamp = (v: number, min: number, max: number) =>
      Math.min(Math.max(v, min), max);

    // x = posisi geser (px). Bertambah saat konten bergerak ke kiri.
    const state = { x: 0 };

    let vw = 0;
    let maxX = 0;
    let snaps: number[] = [0];
    let meta: { c: number; w: number }[] = [];

    let lastX = 0;
    let velS = 0; // kecepatan halus (px / frame)
    let motion = 0; // 0..1 intensitas gerak, mengatur efek scale / parallax
    let skew = 0;
    let idle = false;

    let dragging = false;
    let moved = false;
    let wasDragged = false;
    let startX = 0;
    let startPos = 0;
    let samples: { x: number; t: number }[] = [];
    let wheelTimer = 0;

    let edgeStart = true;
    let edgeEnd = false;

    const measure = () => {
      vw = viewport.clientWidth;

      const inset = slides[0].offsetLeft;
      const step =
        slides.length > 1
          ? slides[1].offsetLeft - slides[0].offsetLeft
          : slides[0].offsetWidth;

      const last = slides[slides.length - 1];
      maxX = Math.max(0, last.offsetLeft + last.offsetWidth + inset - vw);

      const set = new Set<number>();
      slides.forEach((_, i) => set.add(Math.round(clamp(i * step, 0, maxX))));
      set.add(Math.round(maxX));
      snaps = Array.from(set).sort((a, b) => a - b);

      meta = slides.map((s) => ({
        c: s.offsetLeft + s.offsetWidth / 2,
        w: s.offsetWidth,
      }));
    };

    const nearestIndex = (x: number) => {
      let best = 0;
      let bestD = Infinity;
      snaps.forEach((s, i) => {
        const d = Math.abs(s - x);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      return best;
    };

    const slideTo = (x: number, duration = 0.9) => {
      gsap.killTweensOf(state);
      gsap.to(state, {
        x,
        duration: reduce ? 0 : duration,
        ease: "power3.out",
        overwrite: true,
      });
    };

    slideApi.current.go = (dir: number) => {
      const i = clamp(nearestIndex(state.x) + dir, 0, snaps.length - 1);
      slideTo(snaps[i], 1);
    };

    // Terapkan posisi + efek gerak ke semua kartu.
    const render = () => {
      gsap.set(track, { x: -state.x });

      const mediaScale = 1 + 0.1 * motion;

      slides.forEach((slide, i) => {
        const m = meta[i];
        const d = clamp(Math.abs(m.c - state.x - vw / 2) / (vw / 2), 0, 1);

        gsap.set(slide, {
          scale: 1 - 0.07 * d * motion,
          skewX: skew,
        });

        const media = medias[i];
        if (media) {
          const limit = ((mediaScale - 1) * m.w) / 2;
          gsap.set(media, {
            scale: mediaScale,
            x: clamp(-velS * 0.9, -limit, limit),
          });
        }
      });
    };

    const tick = () => {
      const vel = state.x - lastX;
      lastX = state.x;

      velS += (vel - velS) * 0.25;

      const targetMotion = reduce ? 0 : clamp(Math.abs(velS) / 24, 0, 1);
      motion += (targetMotion - motion) * 0.12;

      const targetSkew = reduce ? 0 : clamp(-velS * 0.22, -6, 6);
      skew += (targetSkew - skew) * 0.2;

      const still =
        Math.abs(velS) < 0.02 && motion < 0.002 && Math.abs(skew) < 0.02;

      if (Math.abs(vel) > 0.001 || !still) {
        idle = false;
        render();
      } else if (!idle) {
        velS = 0;
        motion = 0;
        skew = 0;
        render();
        idle = true;
      }

      const atStart = state.x <= 1;
      const atEnd = state.x >= maxX - 1;

      if (atStart !== edgeStart || atEnd !== edgeEnd) {
        edgeStart = atStart;
        edgeEnd = atEnd;
        setEdge({ start: atStart, end: atEnd });
      }
    };

    // ---------- Drag ----------

    const resetTilt = () => {
      gsap.to(cards, {
        rotationX: 0,
        rotationY: 0,
        scale: 1,
        duration: 0.4,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;

      dragging = true;
      moved = false;
      wasDragged = false;
      startX = e.clientX;
      startPos = state.x;
      samples = [{ x: e.clientX, t: performance.now() }];

      gsap.killTweensOf(state);
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;

      const dx = e.clientX - startX;

      if (!moved && Math.abs(dx) > SLIDER.dragThreshold) {
        moved = true;
        viewport.classList.add("is-dragging");
        resetTilt();
      }

      if (!moved) return;

      let nx = startPos - dx;

      // Kenyal di ujung.
      if (nx < 0) nx *= SLIDER.rubber;
      else if (nx > maxX) nx = maxX + (nx - maxX) * SLIDER.rubber;

      state.x = nx;

      const now = performance.now();
      samples.push({ x: e.clientX, t: now });
      samples = samples.filter((s) => now - s.t < 100);
    };

    const onUp = () => {
      if (!dragging) return;

      dragging = false;
      viewport.classList.remove("is-dragging");

      if (!moved) return;
      wasDragged = true;

      let v = 0; // px / ms, searah state.x
      if (samples.length > 1) {
        const a = samples[0];
        const b = samples[samples.length - 1];
        v = -(b.x - a.x) / Math.max(b.t - a.t, 1);
      }

      const startIdx = nearestIndex(startPos);
      const projected = clamp(state.x + v * SLIDER.throw, 0, maxX);

      const idx = clamp(
        nearestIndex(projected),
        startIdx - SLIDER.maxJump,
        startIdx + SLIDER.maxJump,
      );

      slideTo(
        snaps[clamp(idx, 0, snaps.length - 1)],
        0.9 + clamp(Math.abs(v), 0, 3) * 0.12,
      );
    };

    // Klik sesudah drag tidak boleh membuka link.
    const onClickCapture = (e: MouseEvent) => {
      if (wasDragged) {
        e.preventDefault();
        e.stopPropagation();
        wasDragged = false;
      }
    };

    const onDragStart = (e: Event) => e.preventDefault();

    // Trackpad / mouse horizontal.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;

      e.preventDefault();
      gsap.killTweensOf(state);

      state.x = clamp(state.x + e.deltaX, 0, maxX);

      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        slideTo(snaps[nearestIndex(state.x)], 0.7);
      }, 140);
    };

    viewport.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    viewport.addEventListener("click", onClickCapture, true);
    viewport.addEventListener("dragstart", onDragStart);
    viewport.addEventListener("wheel", onWheel, { passive: false });

    // ---------- Hover: tilt 3D + sorotan mengikuti kursor ----------

    const cardCleanups: (() => void)[] = [];

    if (!reduce) {
      cards.forEach((card) => {
        gsap.set(card, { transformPerspective: 1100 });

        const onCardMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse" || dragging) return;

          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;

          card.style.setProperty("--mx", `${e.clientX - r.left}px`);
          card.style.setProperty("--my", `${e.clientY - r.top}px`);

          gsap.to(card, {
            rotationY: px * SLIDER.tiltY,
            rotationX: -py * SLIDER.tiltX,
            scale: 1.02,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        };

        const onCardLeave = () => {
          gsap.to(card, {
            rotationX: 0,
            rotationY: 0,
            scale: 1,
            duration: 0.9,
            ease: "elastic.out(1, 0.55)",
            overwrite: "auto",
          });
        };

        card.addEventListener("pointermove", onCardMove);
        card.addEventListener("pointerleave", onCardLeave);

        cardCleanups.push(() => {
          card.removeEventListener("pointermove", onCardMove);
          card.removeEventListener("pointerleave", onCardLeave);
        });
      });
    }

    // ---------- Setup ----------

    measure();
    state.x = 0;
    lastX = 0;
    render();

    edgeStart = true;
    edgeEnd = maxX <= 1;
    setEdge({ start: edgeStart, end: edgeEnd });

    // Muncul bergantian saat kategori diganti (bukan saat pertama dimuat).
    if (hasMounted.current && !reduce) {
      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: 70, rotationY: -14, transformPerspective: 1100 },
        {
          autoAlpha: 1,
          y: 0,
          rotationY: 0,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "opacity,visibility",
        },
      );
    }
    hasMounted.current = true;

    gsap.ticker.add(tick);

    const resizeObserver = new ResizeObserver(() => {
      measure();
      state.x = clamp(state.x, 0, maxX);
      idle = false;
      render();
    });
    resizeObserver.observe(viewport);

    return () => {
      gsap.ticker.remove(tick);
      resizeObserver.disconnect();

      viewport.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      viewport.removeEventListener("click", onClickCapture, true);
      viewport.removeEventListener("dragstart", onDragStart);
      viewport.removeEventListener("wheel", onWheel);

      cardCleanups.forEach((fn) => fn());
      window.clearTimeout(wheelTimer);

      gsap.killTweensOf(state);
      gsap.killTweensOf(cards);

      const targets = [
        track,
        ...slides,
        ...cards,
        ...(medias.filter(Boolean) as HTMLElement[]),
      ];
      gsap.set(targets, { clearProps: "all" });

      viewport.classList.remove("is-dragging");
    };
  }, [activeCategory, activeItems.length]);

  // =========================================
  // GALLERY CATEGORY
  // =========================================

  const categories: {
    id: GalleryCategory;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "projects",
      label: "Projects",
      icon: <Code2 size={26} />,
    },
    {
      id: "certificates",
      label: "Certificates",
      icon: <FileBadge size={26} />,
    },
    {
      id: "awards",
      label: "Awards",
      icon: <Award size={26} />,
    },
  ];

  const handleCategoryChange = (category: GalleryCategory) => {
    if (category !== activeCategory) setActiveCategory(category);
  };

  // =========================================
  // GALLERY SLIDE
  // =========================================

  const renderSlide = (item: GalleryItem) => (
    <div key={item.id} className="showcase__slide">
      <article className="showcase__card">
        <div className="showcase__card-image">
          <div className="showcase__card-media">
            {item.image ? (
              <img
                src={item.image}
                alt={item.imageAlt}
                loading="lazy"
                draggable={false}
              />
            ) : (
              <div className="showcase__image-placeholder">
                {activeCategory === "projects" && <Code2 size={40} />}

                {activeCategory === "certificates" && <FileBadge size={40} />}

                {activeCategory === "awards" && <Award size={40} />}
              </div>
            )}
          </div>

          {item.isPlaceholder && (
            <span className="showcase__sample">SAMPLE</span>
          )}
        </div>

        <div className="showcase__card-info">
          <h3>{item.title}</h3>

          {item.description && <p>{item.description}</p>}
        </div>

        <div className="showcase__card-footer">
          <button
            type="button"
            className="showcase__details"
            aria-label={`Details: ${item.title}`}
            onClick={() => setModalItem(item)}
          >
            <span>Details</span>
            <ArrowRight size={21} />
          </button>
        </div>
      </article>
    </div>
  );

  // =========================================
  // RENDER
  // =========================================

  return (
    <>
      {/* =====================================
          PORTOFOLIO TRANSITION (tanpa background)
      ===================================== */}

      <section
        ref={transitionRef}
        className="portfolio-gateway"
        id="portfolio-transition"
        aria-label="Portfolio transition"
      >
        <div className="portfolio-gateway__stage">
          <p ref={eyebrowRef} className="portfolio-gateway__eyebrow">
            DISCOVER MY WORK
          </p>

          {/* Kursor memilih huruf; zoom masuk ke titik anchor huruf itu. */}
          <h2
            ref={titleRef}
            className="portfolio-gateway__title"
            aria-label="Portofolio"
          >
            {LETTERS.map((ch, i) => (
              <span
                key={i}
                ref={(el) => {
                  letterRefs.current[i] = el;
                }}
                className="portfolio-gateway__letter"
                aria-hidden="true"
              >
                {ch}
              </span>
            ))}
          </h2>

          <p ref={hintRef} className="portfolio-gateway__hint">
            SCROLL TO EXPLORE
          </p>

          {/* Pengaman akhir transisi */}
          <div
            ref={veilRef}
            className="portfolio-gateway__veil"
            aria-hidden="true"
          />
        </div>
      </section>

      {/* =====================================
          LIGHT PORTFOLIO SHOWCASE
      ===================================== */}

      <section
        ref={showcaseRef}
        id="portfolio"
        className="showcase"
        aria-labelledby="showcase-heading"
      >
        {/* Target link navbar "Works" (#works) */}
        <span id="works" className="showcase__anchor" aria-hidden="true" />

        <div className="showcase__container">
          {/* Heading */}
          <header className="showcase__header">
            <span className="showcase__eyebrow">
              SELECTED WORKS & RECOGNITION
            </span>

            <h2 id="showcase-heading">Portofolio</h2>
          </header>

          {/* Category selector */}
          <div
            className="showcase__tabs"
            role="tablist"
            aria-label="Portfolio categories"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={[
                    "showcase__tab",
                    isActive ? "showcase__tab--active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => handleCategoryChange(category.id)}
                >
                  {category.icon}

                  <span>{category.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Slider selebar layar */}
        {activeItems.length > 0 ? (
          <div className="showcase__slider">
            <div
              ref={viewportRef}
              className="showcase__viewport"
              role="tabpanel"
              aria-label={`${activeCategory} — geser kiri kanan`}
            >
              <div ref={trackRef} className="showcase__track">
                {activeItems.map((item) => renderSlide(item))}
              </div>
            </div>

            <button
              type="button"
              className="showcase__nav showcase__nav--prev"
              onClick={() => slideApi.current.go(-1)}
              disabled={edge.start}
              aria-label="Previous items"
            >
              <ChevronLeft size={30} />
            </button>

            <button
              type="button"
              className="showcase__nav showcase__nav--next"
              onClick={() => slideApi.current.go(1)}
              disabled={edge.end}
              aria-label="Next items"
            >
              <ChevronRight size={30} />
            </button>
          </div>
        ) : (
          <div className="showcase__container">
            <div className="showcase__empty">
              {activeCategory === "certificates" ? (
                <FileBadge size={34} />
              ) : (
                <Award size={34} />
              )}

              <h3>No items published yet</h3>

              <p>Items added to the portfolio data will appear here.</p>
            </div>
          </div>
        )}
        
        {/* Galeri foto: menyatu di dalam section showcase */}
        <PhotoTunnel />
      </section>

      {modalItem && (
        <DetailModal
          item={modalItem}
          category={activeCategory}
          onClose={closeModal}
        />
      )}
    </>
  );
};

export default PortfolioGateway;
