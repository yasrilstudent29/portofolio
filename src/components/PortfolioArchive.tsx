import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Code2, FileBadge, Award, ExternalLink } from "lucide-react";

import gsap from "gsap";

import { portfolioData } from "../data/portfolio";
import { useSectionReveal } from "../hooks/useSectionReveal";

import "./PortfolioArchive.css";

type ArchiveCategory = "projects" | "certificates" | "awards";
type FolderState = "closed" | "hover" | "open";

interface ArchiveEntry {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  image?: string;
  imageAlt: string;
  targetUrl?: string;
  isPlaceholder?: boolean;
}

interface ArchiveFolder {
  id: ArchiveCategory;
  title: string;
  items: ArchiveEntry[];
}

/* =========================================================
   POSE KAMU BISA DISETEL DI SINI
   ---------------------------------------------------------
   Semua angka x / y adalah PECAHAN dari lebar / tinggi folder,
   jadi otomatis ikut mengecil di tablet & mobile.
   Array dibaca dari kartu paling belakang (index 0) sampai
   kartu paling depan. Kalau jumlah kartu bukan 6, nilainya
   di-interpolasi otomatis.
========================================================= */
const OPEN_POSE = {
  // geser horizontal: kartu belakang di kiri, kartu depan ke kanan
  x: [-0.04, -0.024, -0.008, 0.008, 0.024, 0.04],
  // naik ke atas: kartu belakang paling tinggi (efek tangga)
  y: [-0.58, -0.515, -0.45, -0.385, -0.32, -0.255],
  // kemiringan (derajat): miring ke kiri di belakang, ke kanan di depan
  rotation: [-3, -2, -0.8, 0.6, 1.8, 2.5],
};

// Sudut bukaan flap depan folder (negatif = sisi atas maju ke arah layar)
const FLAP = {
  open: { desktop: -17.5, mobile: -14 },
  hover: { desktop: -6, mobile: -5 },
};

// Efek kartu "mengambang" saat disorot (hanya ketika folder terbuka).
// lift = pecahan dari tinggi folder, scale = pembesaran kecil.
const CARD_HOVER = { lift: 0.05, scale: 1.03 };

const sample = (values: number[], t: number) => {
  if (values.length === 1) return values[0];

  const position = t * (values.length - 1);
  const from = Math.floor(position);
  const to = Math.min(from + 1, values.length - 1);

  return values[from] + (values[to] - values[from]) * (position - from);
};

export const PortfolioArchive: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  // Hover dan klik punya state masing-masing.
  const [hoveredFolderId, setHoveredFolderId] =
    useState<ArchiveCategory | null>(null);

  const [openedFolderId, setOpenedFolderId] = useState<ArchiveCategory | null>(
    null,
  );

  // Naik setiap window di-resize, supaya posisi kartu dihitung ulang.
  const [layoutVersion, setLayoutVersion] = useState(0);

  // Mengingat state terakhir tiap folder, supaya hanya folder yang
  // berubah saja yang dianimasikan.
  const appliedRef = useRef<
    Record<string, { state: FolderState; layout: number }>
  >({});

  useSectionReveal(sectionRef);

  // Data semua folder.
  const folders = useMemo<ArchiveFolder[]>(() => {
    const projects: ArchiveEntry[] = portfolioData.projects.items.map(
      (item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.category,
        date: item.year,
        image: item.image || undefined,
        imageAlt: item.imageAlt || item.title,
        targetUrl: item.liveUrl?.trim() || item.sourceUrl?.trim() || undefined,
        isPlaceholder: item.isPlaceholder,
      }),
    );

    const certificates: ArchiveEntry[] = portfolioData.certificates.items.map(
      (item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.issuer,
        date: item.date,
        image: item.image,
        imageAlt: item.imageAlt || item.title,
        targetUrl: item.verificationUrl?.trim() || undefined,
      }),
    );

    const awards: ArchiveEntry[] = portfolioData.awards.items.map((item) => ({
      id: item.id,
      title: item.title,
      subtitle: item.issuer,
      date: item.date,
      image: item.image,
      imageAlt: item.imageAlt || item.title,
      targetUrl: item.verificationUrl?.trim() || undefined,
      isPlaceholder: item.isPlaceholder,
    }));

    return [
      { id: "projects", title: "Projects", items: projects },
      { id: "certificates", title: "Certificates", items: certificates },
      { id: "awards", title: "Awards", items: awards },
    ];
  }, []);

  // Hitung ulang saat layar di-resize.
  useEffect(() => {
    let frame = 0;

    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setLayoutVersion((v) => v + 1));
    };

    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Klik di luar folder menutup folder yang terbuka.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;

      if (target?.closest("[data-archive-folder]")) return;

      setOpenedFolderId(null);
    };

    document.addEventListener("pointerdown", onPointerDown);

    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Bersihkan tween saat komponen dilepas.
  useEffect(() => {
    const section = sectionRef.current;

    return () => {
      appliedRef.current = {};

      if (!section) return;

      gsap.killTweensOf(
        Array.from(
          section.querySelectorAll(
            ".archive__folder-front, .archive__preview-card",
          ),
        ),
      );
    };
  }, []);

  // =========================================================
  // ANIMASI: closed -> hover (buka sedikit) -> open (terbuka penuh)
  // =========================================================
  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const isMobile = window.innerWidth <= 600;

    const folderElements = Array.from(
      section.querySelectorAll<HTMLElement>("[data-archive-folder]"),
    );

    folderElements.forEach((folderElement) => {
      const folderId = folderElement.dataset.archiveFolder as ArchiveCategory;

      const state: FolderState =
        openedFolderId === folderId
          ? "open"
          : hoveredFolderId === folderId
            ? "hover"
            : "closed";

      const previous = appliedRef.current[folderId];

      // Tidak ada perubahan -> jangan sentuh animasi yang sedang berjalan.
      if (
        previous &&
        previous.state === state &&
        previous.layout === layoutVersion
      ) {
        return;
      }

      // Pertama kali render / setelah resize: langsung pasang posisi.
      const immediate =
        reduceMotion || !previous || previous.layout !== layoutVersion;

      appliedRef.current[folderId] = { state, layout: layoutVersion };

      const front = folderElement.querySelector<HTMLElement>(
        ".archive__folder-front",
      );

      const cards = Array.from(
        folderElement.querySelectorAll<HTMLElement>(".archive__preview-card"),
      );

      if (!front || cards.length === 0) return;

      const width = folderElement.offsetWidth;
      const height = folderElement.offsetHeight;
      const count = cards.length;

      const run = (targets: gsap.TweenTarget, vars: gsap.TweenVars) =>
        gsap.to(
          targets,
          immediate
            ? { ...vars, duration: 0, delay: 0, stagger: 0 }
            : { ...vars, overwrite: "auto" },
        );

      // ---------------------------------------------
      // Flap depan: berengsel di sisi BAWAH, sisi atas maju
      // ke arah layar seperti folder yang dibuka sedikit.
      // ---------------------------------------------
      const flapAngle =
        state === "open"
          ? FLAP.open[isMobile ? "mobile" : "desktop"]
          : state === "hover"
            ? FLAP.hover[isMobile ? "mobile" : "desktop"]
            : 0;

      run(front, {
        rotationX: flapAngle,
        transformPerspective: width * 2,
        transformOrigin: "50% 100%",
        duration: state === "open" ? 0.7 : 0.45,
        ease: state === "open" ? "power3.out" : "power2.out",
      });

      // ---------------------------------------------
      // Kartu isi folder
      // ---------------------------------------------
      // Folder tidak terbuka -> semua kartu kembali ke posisi normal.
      if (state !== "open") {
        const faces = Array.from(
          folderElement.querySelectorAll<HTMLElement>(".archive__preview-face"),
        );

        if (faces.length > 0) {
          run(faces, { y: 0, scale: 1, duration: 0.3, ease: "power2.out" });
        }
      }

      const tOf = (index: number) => (count <= 1 ? 0.5 : index / (count - 1));

      if (state === "open") {
        // Tersusun seperti tangga: belakang tinggi & miring kiri,
        // depan rendah & miring kanan.
        run(cards, {
          x: (index: number) => sample(OPEN_POSE.x, tOf(index)) * width,
          y: (index: number) => sample(OPEN_POSE.y, tOf(index)) * height,
          rotation: (index: number) => sample(OPEN_POSE.rotation, tOf(index)),
          scale: 1,
          autoAlpha: 1,

          transformOrigin: "50% 100%",

          duration: 0.85,
          stagger: { each: 0.05, from: "start" },
          ease: "power3.out",
        });

        return;
      }

      if (state === "hover") {
        // Hanya mengintip sedikit dari dalam folder.
        run(cards, {
          x: (index: number) => (index - (count - 1) / 2) * 0.007 * width,
          y: (index: number) => (-0.085 + tOf(index) * 0.03) * height,
          rotation: (index: number) => -1.2 + tOf(index) * 2.2,
          scale: 0.98,
          autoAlpha: 0.94,

          transformOrigin: "50% 100%",

          duration: 0.45,
          stagger: 0.04,
          ease: "power2.out",
        });

        return;
      }

      // Tertutup.
      run(cards, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 0.96,
        autoAlpha: 0.78,

        transformOrigin: "50% 100%",

        duration: 0.5,
        stagger: { each: 0.025, from: "end" },
        ease: "power2.out",
      });
    });
  }, [hoveredFolderId, openedFolderId, layoutVersion, folders]);

  // Ikon folder.
  const getFolderIcon = (category: ArchiveCategory, size = 24) => {
    if (category === "projects") {
      return <Code2 size={size} strokeWidth={1.7} />;
    }

    if (category === "certificates") {
      return <FileBadge size={size} strokeWidth={1.7} />;
    }

    return <Award size={size} strokeWidth={1.7} />;
  };

  // Klik pada permukaan folder membuka / menutup folder.
  const handleFolderClick = (
    event: React.MouseEvent<HTMLDivElement>,
    folderId: ArchiveCategory,
  ) => {
    const target = event.target as HTMLElement;

    // Klik pada satu kartu tidak boleh menutup folder.
    if (target.closest(".archive__preview-card")) return;

    setOpenedFolderId((previous) => (previous === folderId ? null : folderId));
  };

  // Dukungan keyboard.
  const handleFolderKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    folderId: ArchiveCategory,
  ) => {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      setOpenedFolderId((previous) =>
        previous === folderId ? null : folderId,
      );
    }

    if (event.key === "Escape") {
      setOpenedFolderId(null);
      setHoveredFolderId(null);
    }
  };

  // Kartu naik sedikit (mengambang) saat dilewati kursor / difokus.
  const liftCard = (
    event: React.PointerEvent<HTMLElement> | React.FocusEvent<HTMLElement>,
    lifted: boolean,
    isOpened: boolean,
  ) => {
    if ("pointerType" in event && event.pointerType === "touch") return;

    if (lifted && !isOpened) return;

    const card = event.currentTarget;

    const face = card.querySelector<HTMLElement>(".archive__preview-face");

    if (!face) return;

    const folderHeight =
      card.closest<HTMLElement>("[data-archive-folder]")?.offsetHeight ?? 320;

    gsap.to(face, {
      y: lifted ? -folderHeight * CARD_HOVER.lift : 0,
      scale: lifted ? CARD_HOVER.scale : 1,
      duration: lifted ? 0.4 : 0.5,
      ease: lifted ? "power3.out" : "power2.out",
      overwrite: "auto",
    });
  };

  // Render satu kartu preview.
  const renderPreviewCard = (
    item: ArchiveEntry,
    index: number,
    isOpened: boolean,
  ) => {
    const content = (
      <span className="archive__preview-face">
        {item.image ? (
          <img
            src={item.image}
            alt={item.imageAlt}
            draggable={false}
            loading="lazy"
          />
        ) : (
          <span className="archive__preview-placeholder">
            <FileBadge size={30} />
          </span>
        )}

        <span className="archive__preview-number">
          {String(index + 1).padStart(2, "0")}
        </span>

        {item.isPlaceholder && (
          <span className="archive__preview-sample">SAMPLE</span>
        )}

        {item.targetUrl && (
          <span className="archive__preview-external">
            <ExternalLink size={15} />
          </span>
        )}
      </span>
    );

    const style: React.CSSProperties = {
      zIndex: index + 1,
    };

    const liftHandlers = {
      onPointerEnter: (event: React.PointerEvent<HTMLElement>) =>
        liftCard(event, true, isOpened),
      onPointerLeave: (event: React.PointerEvent<HTMLElement>) =>
        liftCard(event, false, isOpened),
      onFocus: (event: React.FocusEvent<HTMLElement>) =>
        liftCard(event, true, isOpened),
      onBlur: (event: React.FocusEvent<HTMLElement>) =>
        liftCard(event, false, isOpened),
    };

    if (item.targetUrl) {
      return (
        <a
          key={item.id}
          href={item.targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="archive__preview-card"
          style={style}
          aria-label={`Open ${item.title}`}
          title={item.title}
          tabIndex={isOpened ? 0 : -1}
          {...liftHandlers}
        >
          {content}
        </a>
      );
    }

    return (
      <div
        key={item.id}
        className="archive__preview-card archive__preview-card--static"
        style={style}
        aria-label={item.title}
        title={item.title}
        {...liftHandlers}
      >
        {content}
      </div>
    );
  };

  return (
    <section
      id="works"
      ref={sectionRef}
      className="section archive"
      aria-label="Projects, certificates, and awards"
    >
      <div className="archive__container">
        <div className="archive__folders" data-reveal>
          {folders.map((folder) => {
            const isOpened = openedFolderId === folder.id;

            const isHovered = hoveredFolderId === folder.id;

            const previewItems = folder.items.slice(0, 6);

            return (
              <div
                key={folder.id}
                data-archive-folder={folder.id}
                className={[
                  "archive__folder",
                  isOpened ? "archive__folder--active" : "",
                  isHovered ? "archive__folder--hovered" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                role="group"
                tabIndex={0}
                aria-label={`${folder.title} folder containing ${folder.items.length} items`}
                aria-expanded={isOpened}
                onPointerEnter={(event) => {
                  if (
                    event.pointerType === "mouse" ||
                    event.pointerType === "pen"
                  ) {
                    setHoveredFolderId(folder.id);
                  }
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType !== "touch") {
                    setHoveredFolderId(null);
                  }
                }}
                onFocusCapture={() => {
                  setHoveredFolderId(folder.id);
                }}
                onBlurCapture={(event) => {
                  const nextTarget = event.relatedTarget;

                  if (
                    !nextTarget ||
                    !event.currentTarget.contains(nextTarget as Node)
                  ) {
                    setHoveredFolderId(null);
                  }
                }}
                onClick={(event) => handleFolderClick(event, folder.id)}
                onKeyDown={(event) => handleFolderKeyDown(event, folder.id)}
              >
                <div className="archive__folder-art">
                  {/* FOLDER BACK */}
                  <div className="archive__folder-back">
                    <svg
                      viewBox="0 0 420 350"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient
                          id={`archive-back-${folder.id}`}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#9297A1"
                            stopOpacity="0.68"
                          />
                          <stop
                            offset="34%"
                            stopColor="#505662"
                            stopOpacity="0.77"
                          />
                          <stop
                            offset="100%"
                            stopColor="#171B25"
                            stopOpacity="0.95"
                          />
                        </linearGradient>
                      </defs>

                      <path
                        d="
                          M 27 42
                          H 170
                          C 195 42 204 30 220 12
                          C 228 3 237 0 251 0
                          H 393
                          Q 419 0 419 26
                          V 324
                          Q 419 349 394 349
                          H 26
                          Q 1 349 1 324
                          V 67
                          Q 1 42 27 42
                          Z
                        "
                        fill={`url(#archive-back-${folder.id})`}
                        stroke="rgba(255,255,255,0.27)"
                        strokeWidth="1.3"
                      />
                    </svg>
                  </div>

                  {/* FOLDER CONTENT */}
                  <div className="archive__preview-stack">
                    {previewItems.length > 0
                      ? previewItems.map((item, index) =>
                          renderPreviewCard(item, index, isOpened),
                        )
                      : [0, 1, 2].map((index) => (
                          <div
                            key={`empty-${folder.id}-${index}`}
                            className={`archive__preview-card archive__preview-card--empty archive__preview-card--empty-${index + 1}`}
                            style={{ zIndex: index + 1 }}
                            aria-hidden="true"
                          >
                            <div className="archive__empty-sheet">
                              {getFolderIcon(folder.id, 29)}

                              <span>{folder.title.toUpperCase()}</span>

                              <span className="archive__empty-sheet-line" />
                              <span className="archive__empty-sheet-line short" />
                            </div>
                          </div>
                        ))}
                  </div>

                  {/* FOLDER FRONT */}
                  <div className="archive__folder-front">
                    <svg
                      viewBox="0 0 420 250"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient
                          id={`archive-front-${folder.id}`}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#747A86"
                            stopOpacity="0.75"
                          />
                          <stop
                            offset="42%"
                            stopColor="#444A56"
                            stopOpacity="0.84"
                          />
                          <stop
                            offset="100%"
                            stopColor="#0B0E15"
                            stopOpacity="0.97"
                          />
                        </linearGradient>
                      </defs>

                      <path
                        d="
                          M 25 1
                          H 145
                          C 165 1 176 10 189 28
                          C 201 45 213 53 234 53
                          H 395
                          Q 419 53 419 77
                          V 225
                          Q 419 249 395 249
                          H 25
                          Q 1 249 1 225
                          V 26
                          Q 1 1 25 1
                          Z
                        "
                        fill={`url(#archive-front-${folder.id})`}
                        stroke="rgba(255,255,255,0.35)"
                        strokeWidth="1.3"
                      />
                    </svg>

                    <div className="archive__folder-meta">
                      <span className="archive__folder-count">
                        {folder.items.length}
                      </span>

                      <span className="archive__folder-title">
                        {folder.title}
                      </span>
                    </div>

                    <span className="archive__folder-action">
                      <span />
                      <span />
                      <span />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
