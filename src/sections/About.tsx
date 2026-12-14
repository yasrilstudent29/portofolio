import React, { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, FileText } from "lucide-react";
import gsap from "gsap";
import { portfolioData } from "../data/portfolio";
import { useSectionReveal } from "../hooks/useSectionReveal";
import "./About.css";

export const About: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);

  const moveXRef = useRef<((value: number) => void) | null>(null);
  const moveYRef = useRef<((value: number) => void) | null>(null);

  const cursorXRef = useRef<((value: number) => void) | null>(null);
  const cursorYRef = useRef<((value: number) => void) | null>(null);

  const [revealActive, setRevealActive] = useState(false);

  useSectionReveal(sectionRef);

  const { about } = portfolioData;

  // Personal information
  const fullName = "Muhammad Yasril Nuryamin";
  const firstNameLine = "Muhammad";
  const lastNameLine = "Yasril Nuryamin";

  const portraitImage = about.portraitImage || "/images/yasril.png";
  const joeyImage = "/images/joey-jordison.png";

  // Smooth cursor and image reveal movement.
  useLayoutEffect(() => {
    const portrait = portraitRef.current;
    const reveal = revealRef.current;
    const cursor = cursorRef.current;

    if (!portrait || !reveal || !cursor) return;

    const bounds = portrait.getBoundingClientRect();

    gsap.set(reveal, {
      "--reveal-x": `${bounds.width / 2}px`,
      "--reveal-y": `${bounds.height / 2}px`,
    });

    gsap.set(cursor, {
      x: bounds.width / 2,
      y: bounds.height / 2,
    });

    moveXRef.current = gsap.quickTo(reveal, "--reveal-x", {
      duration: 0.22,
      ease: "power3.out",
    });

    moveYRef.current = gsap.quickTo(reveal, "--reveal-y", {
      duration: 0.22,
      ease: "power3.out",
    });

    cursorXRef.current = gsap.quickTo(cursor, "x", {
      duration: 0.12,
      ease: "power3.out",
    });

    cursorYRef.current = gsap.quickTo(cursor, "y", {
      duration: 0.12,
      ease: "power3.out",
    });

    return () => {
      gsap.killTweensOf(reveal);
      gsap.killTweensOf(cursor);

      moveXRef.current = null;
      moveYRef.current = null;

      cursorXRef.current = null;
      cursorYRef.current = null;
    };
  }, []);

  // Calculate cursor position relative to the portrait.
  const updateRevealPosition = (event: React.PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();

    const x = Math.max(0, Math.min(event.clientX - bounds.left, bounds.width));

    const y = Math.max(0, Math.min(event.clientY - bounds.top, bounds.height));

    moveXRef.current?.(x);
    moveYRef.current?.(y);

    cursorXRef.current?.(x);
    cursorYRef.current?.(y);
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;

    updateRevealPosition(event);
    setRevealActive(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    updateRevealPosition(event);

    if (event.pointerType !== "touch") {
      setRevealActive(true);
    }
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") {
      setRevealActive(false);
    }
  };

  // Touch interaction: tap to reveal Joey.
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") return;

    updateRevealPosition(event);
    setRevealActive((previous) => !previous);
  };

  // Keyboard accessibility.
  const handlePortraitKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setRevealActive((previous) => !previous);
    }

    if (event.key === "Escape") {
      setRevealActive(false);
    }
  };

  // Navigate to the Projects section.
  const handleProjectsClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();

    const target = document.querySelector(about.nextSectionHref);

    target?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section about"
      aria-labelledby="about-heading"
    >
      {/* CENTERED ABOUT HEADING */}
      <header className="about__heading" data-reveal>
        <h2 id="about-heading">ABOUT ME</h2>
      </header>

      {/* THREE-COLUMN PERSONAL INTRODUCTION */}
      <div className="container about__grid">
        {/* LEFT COLUMN: NAME AND PERSONAL INFORMATION */}
        <div className="about__identity" data-reveal>
          <p className="about__hello">Hi, I'm</p>

          <h3 className="about__name">
            <span>{firstNameLine}</span>
            <span>{lastNameLine}</span>
          </h3>

          <div className="about__personal-info">
            <p className="about__role">Mahasiswa Teknik Informatika</p>

            <p className="about__meta">Universitas Dayanu Ikhsanuddin</p>

            <p className="about__meta">Fakultas Teknik · Semester 7</p>

            <p className="about__meta">Baubau, Sulawesi Tenggara</p>
          </div>

          <a
            href="/documents/yasril-cv.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="about__button about__button--cv"
          >
            <FileText size={19} aria-hidden="true" />
            <span>View CV</span>
          </a>
        </div>

        {/* CENTER COLUMN: INTERACTIVE PORTRAIT */}
        <div className="about__portrait-column" data-reveal>
          <div
            ref={portraitRef}
            className={`about__portrait ${
              revealActive ? "about__portrait--active" : ""
            }`}
            role="button"
            tabIndex={0}
            aria-label={`Interactive portrait of ${fullName}. Move the cursor or tap to reveal Joey Jordison.`}
            aria-pressed={revealActive}
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onKeyDown={handlePortraitKeyDown}
            onBlur={() => setRevealActive(false)}
          >
            {/* Main portrait: Yasril */}
            <img
              src={portraitImage}
              alt={`Portrait of ${fullName}`}
              className="about__portrait-main"
              loading="eager"
              draggable={false}
            />

            {/* Alternative portrait: Joey Jordison */}
            <div
              ref={revealRef}
              className="about__portrait-reveal"
              aria-hidden="true"
            >
              <img src={joeyImage} alt="" draggable={false} />
            </div>

            {/* Bottom image fade */}
            <div className="about__portrait-fade" aria-hidden="true" />

            {/* Small circular cursor */}
            <div
              ref={cursorRef}
              className="about__custom-cursor"
              aria-hidden="true"
            />

            {/* Interaction hints */}
            <span className="about__portrait-hint about__portrait-hint--desktop">
              MOVE CURSOR TO REVEAL
            </span>

            <span className="about__portrait-hint about__portrait-hint--mobile">
              TAP TO REVEAL
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: BIOGRAPHY */}
        <div className="about__introduction" data-reveal>
          <div className="about__bio">
            <p>
              Saya adalah mahasiswa Teknik Informatika di Universitas Dayanu
              Ikhsanuddin yang memiliki ketertarikan pada pengembangan website
              dan teknologi digital.
            </p>

            <p>
              Saat ini saya terus mengembangkan kemampuan melalui proses
              belajar, mengeksplorasi teknologi web modern, dan membangun
              berbagai proyek secara langsung. Bagi saya, setiap proyek adalah
              kesempatan untuk memperoleh pengalaman dan berkembang.
            </p>
          </div>

          <a
            href={about.nextSectionHref}
            onClick={handleProjectsClick}
            className="about__button about__button--projects"
          >
            <span className="about__code-icon" aria-hidden="true">
              &lt;/&gt;
            </span>

            <span>View Projects</span>

            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};
