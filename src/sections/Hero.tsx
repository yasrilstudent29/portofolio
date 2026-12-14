import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { portfolioData } from '../data/portfolio';
import {
  FigureArtwork,
  ForegroundLeftArtwork,
  ForegroundRightArtwork,
  GroundArtwork,
  MountainArtwork,
  SkyArtwork,
} from '../components/HeroLayers';
import './Hero.css';

gsap.registerPlugin(ScrollTrigger);

export const Hero: React.FC = () => {
  const heroRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const skyRef = useRef<HTMLDivElement | null>(null);
  const skyTintRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const mountainRef = useRef<HTMLDivElement | null>(null);
  const groundRef = useRef<HTMLDivElement | null>(null);
  const figureRef = useRef<HTMLDivElement | null>(null);
  const typographyRef = useRef<HTMLDivElement | null>(null);
  const fgLeftRef = useRef<HTMLDivElement | null>(null);
  const fgRightRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(typographyRef.current, { opacity: 1, y: 0, scale: 1 });
        gsap.set([fgLeftRef.current, fgRightRef.current], { opacity: 0.45 });
        return;
      }

      // Initial entrance states before scroll starts:
      // Foreground frames the landscape; title is tucked beneath the horizon waiting for Stage 2
      gsap.set(typographyRef.current, {
        opacity: 0,
        y: 78,
        scale: 0.93,
      });

      // Subtle atmospheric entry on initial page paint
      gsap.from(
        [fgLeftRef.current, fgRightRef.current, figureRef.current, hudRef.current],
        {
          opacity: 0,
          duration: 1.05,
          ease: 'power3.out',
          stagger: 0.08,
          clearProps: 'opacity',
        }
      );

      const mm = gsap.matchMedia();

      const buildScrollSequence = (isMobile: boolean) => {
        const scrollDistance = isMobile ? '+=155%' : '+=240%';

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stageEl,
            start: 'top top',
            end: scrollDistance,
            pin: true,
            pinSpacing: true,
            scrub: isMobile ? 0.85 : 1.05,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // STAGE 1 — FOREGROUND EXIT (short initial scroll span)
        tl.addLabel('foreground-exit', 0);
        tl.to(
          fgLeftRef.current,
          {
            xPercent: isMobile ? -48 : -42,
            yPercent: 14,
            scale: isMobile ? 1.85 : 2.15,
            opacity: 0,
            duration: 0.22,
            ease: 'power2.in',
          },
          'foreground-exit'
        )
          .to(
            fgRightRef.current,
            {
              xPercent: isMobile ? 48 : 42,
              yPercent: 14,
              scale: isMobile ? 1.85 : 2.15,
              opacity: 0,
              duration: 0.22,
              ease: 'power2.in',
            },
            'foreground-exit'
          )
          .to(
            hudRef.current,
            {
              opacity: 0,
              y: 16,
              duration: 0.14,
              ease: 'power1.out',
            },
            'foreground-exit'
          );

        // STAGE 2 — TYPOGRAPHY REVEAL (rises behind the human figure once foreground clears)
        tl.addLabel('typography-reveal', 0.18);
        tl.to(
          typographyRef.current,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.24,
            ease: 'power3.out',
          },
          'typography-reveal'
        );

        // STAGE 3 — LANDSCAPE MOVEMENT (mountains, ground & figure shift subtly upward & scale)
        tl.addLabel('landscape-move', 0.38);
        tl.to(
          mountainRef.current,
          {
            y: isMobile ? -14 : -22,
            scale: isMobile ? 1.04 : 1.07,
            duration: 0.24,
            ease: 'power1.inOut',
          },
          'landscape-move'
        )
          .to(
            groundRef.current,
            {
              y: isMobile ? -18 : -28,
              scale: isMobile ? 1.05 : 1.08,
              duration: 0.24,
              ease: 'power1.inOut',
            },
            'landscape-move'
          )
          .to(
            figureRef.current,
            {
              y: isMobile ? -18 : -28,
              scale: isMobile ? 1.05 : 1.08,
              duration: 0.24,
              ease: 'power1.inOut',
            },
            'landscape-move'
          );

        // STAGE 4 — SHARED UPWARD MOVEMENT (typography, figure, ground & mountains travel together)
        tl.addLabel('shared-ascent', 0.6);
        tl.to(
          worldRef.current,
          {
            yPercent: isMobile ? -22 : -28,
            duration: 0.26,
            ease: 'none',
          },
          'shared-ascent'
        ).to(
          skyRef.current,
          {
            yPercent: -6,
            duration: 0.26,
            ease: 'none',
          },
          'shared-ascent'
        );

        // STAGE 5 — TRANSITION TO ABOUT (landscape recedes smoothly into #080B12)
        tl.addLabel('about-transition', 0.84);
        tl.to(
          worldRef.current,
          {
            yPercent: isMobile ? -44 : -54,
            opacity: 0.14,
            duration: 0.22,
            ease: 'power1.in',
          },
          'about-transition'
        )
          .to(
            skyTintRef.current,
            {
              opacity: 0.92,
              duration: 0.22,
              ease: 'power1.inOut',
            },
            'about-transition'
          )
          .to(
            skyRef.current,
            {
              yPercent: -12,
              duration: 0.22,
              ease: 'none',
            },
            'about-transition'
          );
      };

      mm.add('(min-width: 768px)', () => {
        buildScrollSequence(false);
      });

      mm.add('(max-width: 767px)', () => {
        buildScrollSequence(true);
      });
    }, heroRef);

    // Refresh ScrollTrigger once fonts & layout settle
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  const { identity } = portfolioData;

  return (
    <section
      id="hero"
      ref={heroRef}
      className="hero"
      aria-label="Hero introduction"
    >
      <div ref={stageRef} className="hero__stage">
        {/* Layer 1: Sky Background */}
        <div ref={skyRef} className="hero__sky">
          <SkyArtwork />
          <div ref={skyTintRef} className="hero__sky-tint" aria-hidden="true" />
        </div>

        {/* Shared World Wrapper (Layers 2–5 move upward together in Stage 4) */}
        <div ref={worldRef} className="hero__world">
          {/* Layer 2: Mountain Landscape */}
          <div className="hero__pos--mountains">
            <div ref={mountainRef} className="hero__anim--mountains">
              <MountainArtwork />
            </div>
          </div>

          {/* Layer 3: Main Portfolio Typography (behind the human figure) */}
          <div className="hero__pos--typography">
            <div ref={typographyRef} className="hero__anim--typography">
              <p className="hero__eyebrow">{identity.heroEyebrow}</p>
              <h1 className="hero__title">{identity.heroTitle}</h1>
              <p className="hero__subtitle">{identity.heroSubtitle}</p>
            </div>
          </div>

          {/* Layer 4: Ground / Terrain */}
          <div className="hero__pos--ground">
            <div ref={groundRef} className="hero__anim--ground">
              <GroundArtwork />
            </div>
          </div>

          {/* Layer 5: Human Figure (overlaps typography, stands atop ground plateau) */}
          <div className="hero__pos--figure">
            <div ref={figureRef} className="hero__anim--figure">
              <FigureArtwork />
            </div>
          </div>
        </div>

        {/* Layer 6: Foreground Trees & Vegetation */}
        <div className="hero__foreground" aria-hidden="true">
          <div ref={fgLeftRef} className="hero__fg-side hero__fg-side--left">
            <ForegroundLeftArtwork />
          </div>
          <div ref={fgRightRef} className="hero__fg-side hero__fg-side--right">
            <ForegroundRightArtwork />
          </div>
        </div>

        {/* Initial Viewport Cue */}
        <div ref={hudRef} className="hero__hud">
          <span className="hero__hud-role">
            {identity.firstName} · {identity.role}
          </span>
          <div className="hero__scroll-cue" aria-hidden="true">
            <span>Scroll</span>
            <span className="hero__scroll-line" />
          </div>
        </div>

        {/* Soft gradient seam into #080B12 About section */}
        <div className="hero__seam" aria-hidden="true" />
      </div>
    </section>
  );
};
