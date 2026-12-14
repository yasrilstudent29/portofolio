import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portfolioData } from "../data/portfolio";
import "./Navbar.css";

gsap.registerPlugin(ScrollTrigger);

/* =========================================================
   GRUP SECTION
   ---------------------------------------------------------
   Satu menu bisa mencakup lebih dari satu section di halaman.
   Contoh: menu "Portfolio" aktif sejak section folder
   (PortfolioArchive) sampai galeri putih.

   Cara 1: tulis id elemen (tanpa #) di EXTRA_SECTIONS.
   Cara 2: tambahkan atribut pada elemen section-nya, misalnya
           <section data-nav-group="#portfolio" ...>
========================================================= */
const EXTRA_SECTIONS: Record<string, string[]> = {
  "#portfolio": ["portfolio-archive"],
};

/* Semua elemen yang termasuk satu menu. */
const getGroupElements = (href: string): Element[] => {
  const els: Element[] = [];

  const main = document.getElementById(href.replace("#", ""));
  if (main) els.push(main);

  (EXTRA_SECTIONS[href] ?? []).forEach((id) => {
    const el = document.getElementById(id);
    if (el && !els.includes(el)) els.push(el);
  });

  document.querySelectorAll(`[data-nav-group="${href}"]`).forEach((el) => {
    if (!els.includes(el)) els.push(el);
  });

  return els;
};

/* Maskot kecil di atas tab aktif. Ikut meluncur saat tab berpindah. */
const Mascot: React.FC = () => (
  <svg
    className="navbar__mascot-svg"
    viewBox="0 0 48 52"
    width="44"
    height="48"
    aria-hidden="true"
    focusable="false"
  >
    <rect
      x="19"
      y="36"
      width="10"
      height="10"
      rx="2"
      transform="rotate(45 24 41)"
      fill="#ffffff"
    />
    <circle cx="24" cy="22" r="20" fill="#ffffff" />
    <ellipse
      className="navbar__mascot-eye"
      cx="16.5"
      cy="21"
      rx="3"
      ry="3.6"
      fill="#1b2230"
    />
    <ellipse
      className="navbar__mascot-eye"
      cx="31.5"
      cy="21"
      rx="3"
      ry="3.6"
      fill="#1b2230"
    />
    <ellipse cx="11" cy="28" rx="3.4" ry="2.2" fill="#ffb3c7" />
    <ellipse cx="37" cy="28" rx="3.4" ry="2.2" fill="#ffb3c7" />
    <path
      d="M20 27 Q24 31 28 27"
      fill="none"
      stroke="#1b2230"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export const Navbar: React.FC = () => {
  const { navigation } = portfolioData;

  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string>(
    navigation[0]?.href ?? "",
  );
  const [indicator, setIndicator] = useState({ x: 0, w: 0, ready: false });

  const listRef = useRef<HTMLUListElement | null>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // Saat menu diklik, tab langsung terkunci ke tujuan sampai scroll selesai,
  // supaya penanda tidak melompat melewati menu lain di tengah jalan.
  const lockRef = useRef<string | null>(null);
  const releaseTimer = useRef<number>(0);

  const activeIndex = Math.max(
    0,
    navigation.findIndex((item) => item.href === activeHref),
  );

  // ---------- Deteksi section aktif (ScrollTrigger) ----------
  // ScrollTrigger sudah paham section yang di-pin / punya jarak tambahan,
  // jadi tidak ada lagi tab yang berkedip atau tersangkut.

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    navigation.forEach((item) => {
      getGroupElements(item.href).forEach((el) => {
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: "top 42%",
            end: "bottom 42%",
            onToggle: (self) => {
              if (self.isActive && !lockRef.current) {
                setActiveHref(item.href);
              }
            },
          }),
        );
      });
    });

    const presentHrefs = navigation
      .filter((item) => getGroupElements(item.href).length > 0)
      .map((item) => item.href);

    const syncEdges = () => {
      if (lockRef.current || !presentHrefs.length) return;

      // Paling atas: menu pertama aktif.
      if (window.scrollY < 12) {
        setActiveHref(presentHrefs[0]);
        return;
      }

      // Paling bawah: menu terakhir aktif (section pendek di akhir
      // halaman tidak pernah mencapai 42% layar).
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;

      if (atBottom) setActiveHref(presentHrefs[presentHrefs.length - 1]);
    };

    const onScroll = () => {
      const hero = document.getElementById("hero");
      const heroBottom = hero
        ? hero.getBoundingClientRect().bottom
        : window.innerHeight;
      setScrolled(window.scrollY > 40 || heroBottom < 120);

      if (lockRef.current) {
        // Sedang scroll karena klik menu: lepas kunci setelah scroll berhenti.
        window.clearTimeout(releaseTimer.current);
        releaseTimer.current = window.setTimeout(() => {
          lockRef.current = null;
          syncEdges();
        }, 180);
        return;
      }

      syncEdges();
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(releaseTimer.current);
      triggers.forEach((t) => t.kill());
    };
  }, [navigation]);

  // ---------- Posisi penanda biru + maskot ----------

  useLayoutEffect(() => {
    let cancelled = false;

    const measure = () => {
      if (cancelled) return;
      const el = linkRefs.current[activeIndex];
      if (!el) return;

      setIndicator((prev) =>
        prev.x === el.offsetLeft && prev.w === el.offsetWidth && prev.ready
          ? prev
          : { x: el.offsetLeft, w: el.offsetWidth, ready: true },
      );
    };

    measure();

    // Ukur ulang jika lebar menu berubah (font selesai dimuat, resize).
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    if (observer && listRef.current) observer.observe(listRef.current);

    document.fonts?.ready.then(measure);

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [activeIndex, navigation.length]);

  // ---------- Klik menu ----------

  const handleNavigate = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    event.preventDefault();

    // Kunci tab ke tujuan. Jika ternyata tidak terjadi scroll
    // (sudah di tempat), kunci dilepas sendiri setelah jeda singkat.
    lockRef.current = href;
    setActiveHref(href);

    window.clearTimeout(releaseTimer.current);
    releaseTimer.current = window.setTimeout(() => {
      lockRef.current = null;
    }, 400);

    if (href === "#hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
      <nav className="navbar__pill" aria-label="Primary navigation">
        <ul
          ref={listRef}
          className={`navbar__list ${
            indicator.ready ? "navbar__list--ready" : ""
          }`}
          style={
            {
              "--ind-x": `${indicator.x}px`,
              "--ind-w": `${indicator.w}px`,
            } as React.CSSProperties
          }
        >
          {/* Penanda biru yang meluncur ke tab aktif */}
          <li className="navbar__indicator" aria-hidden="true" />

          {/* Maskot di atas tab aktif */}
          <li className="navbar__mascot" aria-hidden="true">
            <span className="navbar__mascot-bob">
              <Mascot />
            </span>
          </li>

          {navigation.map((item, index) => (
            <li key={item.href} className="navbar__item">
              <a
                ref={(el) => {
                  linkRefs.current[index] = el;
                }}
                href={item.href}
                className={`navbar__link ${
                  index === activeIndex ? "navbar__link--active" : ""
                }`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={(e) => handleNavigate(e, item.href)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
};
