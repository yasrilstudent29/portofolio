import React, { useLayoutEffect, useRef } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "./PhotoTunnel.css";

gsap.registerPlugin(ScrollTrigger);

interface TunnelPhoto {
  src: string;
  alt: string;
  x: number;
  y: number;
  rot: number;
  at: number;
  depth: number;
}

const PHOTO_W = 14;
const PHOTO_RATIO = 0.8;

const PHOTOS: TunnelPhoto[] = [
  {
    src: "/images/gallery/01.jpg",
    alt: "Foto kegiatan 1",
    x: 60,
    y: 38,
    rot: 6,
    at: 0.0,
    depth: 120,
  },
  {
    src: "/images/gallery/02.jpg",
    alt: "Foto kegiatan 2",
    x: 26,
    y: 60,
    rot: -4,
    at: 0.3,
    depth: 90,
  },
  {
    src: "/images/gallery/03.jpg",
    alt: "Foto kegiatan 3",
    x: 78,
    y: 54,
    rot: 4,
    at: 0.7,
    depth: 40,
  },
  {
    src: "/images/gallery/04.jpg",
    alt: "Foto kegiatan 4",
    x: 44,
    y: 66,
    rot: 3,
    at: 1.1,
    depth: -10,
  },
  {
    src: "/images/gallery/05.jpg",
    alt: "Foto kegiatan 5",
    x: 66,
    y: 70,
    rot: -7,
    at: 1.5,
    depth: 30,
  },
  {
    src: "/images/gallery/06.jpg",
    alt: "Foto kegiatan 6",
    x: 34,
    y: 36,
    rot: 3,
    at: 1.9,
    depth: -60,
  },
  {
    src: "/images/gallery/07.jpg",
    alt: "Foto kegiatan 7",
    x: 90,
    y: 34,
    rot: -5,
    at: 2.3,
    depth: -90,
  },
  {
    src: "/images/gallery/08.jpg",
    alt: "Foto kegiatan 8",
    x: 10,
    y: 52,
    rot: -5,
    at: 2.7,
    depth: -120,
  },
];

const TUNNEL = {
  enter: 1,
  warmup: 2.3,
  life: 4.6,
  startZ: -4500,
  endZ: 450,
  fadeIn: 0.28,
  fadeOut: 0.16,
  kick: 16,
  scrollPerUnit: 0.9,
  tail: 0.5,
  parallax: 14,
};

const PERSPECTIVE = 1000;

const S_MIN = PERSPECTIVE / (PERSPECTIVE - TUNNEL.startZ);
const S_MAX = PERSPECTIVE / (PERSPECTIVE - TUNNEL.endZ);

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

const zAt = (p: number) =>
  PERSPECTIVE - PERSPECTIVE / (S_MIN * Math.pow(S_MAX / S_MIN, p));

export const PhotoTunnel: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const originRef = useRef<HTMLDivElement | null>(null);
  const photoRefs = useRef<(HTMLDivElement | null)[]>([]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const origin = originRef.current;
    const photos = photoRefs.current.filter(Boolean) as HTMLDivElement[];

    if (!section || !stage || !origin || !photos.length) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const finePointer = window.matchMedia("(pointer: fine)").matches;

    // Decode semua foto di awal (di luar main thread) supaya tidak patah-patah
    // saat foto pertama kali muncul ketika di-scroll.
    section
      .querySelectorAll<HTMLImageElement>(".tunnel__card > img")
      .forEach((img) => {
        img.decode?.().catch(() => {});
      });

    const ctx = gsap.context(() => {
      photos.forEach((el, i) => {
        gsap.set(el, {
          xPercent: -50,
          yPercent: -50,
          rotation: PHOTOS[i].rot,
        });
      });

      if (reduceMotion) {
        gsap.set(photos, { z: 0, autoAlpha: 1 });
        gsap.set(origin, { autoAlpha: 0 });
        return;
      }

      gsap.set(origin, { autoAlpha: 0, scale: 0.4 });
      gsap.set(stage, { "--px": 0, "--py": 0 });

      const floats = photos.map((el) => {
        const inner = el.querySelector<HTMLElement>(".tunnel__float");

        return gsap.to(inner, {
          y: gsap.utils.random(-20, -10),
          x: gsap.utils.random(-6, 6),
          rotation: gsap.utils.random(-1.8, 1.8),
          duration: gsap.utils.random(2.6, 4.2),
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          paused: true,
        });
      });

      const lastStart = Math.max(...PHOTOS.map((p) => p.at));
      const total = lastStart - TUNNEL.warmup + TUNNEL.life + TUNNEL.tail;

      const pinLength = () => window.innerHeight * total * TUNNEL.scrollPerUnit;
      const preLength = () => window.innerHeight * TUNNEL.enter;

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${pinLength()}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: -1,
      });

      // Titik asal (titik hilang) berada di tengah BAGIAN section yang
      // terlihat di layar. Saat section baru naik dari bawah, titik itu
      // sudah ada di layar; saat section menempel (pin) titik tepat di tengah.
      const updateOrigin = () => {
        const rect = section.getBoundingClientRect();
        const top = Math.max(rect.top, 0);
        const bottom = Math.min(rect.bottom, window.innerHeight);

        const oy =
          bottom > top && rect.height > 0
            ? (((top + bottom) / 2 - rect.top) / rect.height) * 100
            : 50;

        stage.style.setProperty("--oy", oy.toFixed(2));
      };

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: () => `top ${Math.round(TUNNEL.enter * 100)}%`,
          end: () => `+=${preLength() + pinLength()}`,
          scrub: 1,
          invalidateOnRefresh: true,
          refreshPriority: -1,
          onUpdate: updateOrigin,
          onRefresh: updateOrigin,
          onToggle: (self) => {
            floats.forEach((tween) =>
              self.isActive ? tween.play() : tween.pause(),
            );
          },
        },
      });

      timeline.to(
        origin,
        { autoAlpha: 1, scale: 1, duration: 0.8, ease: "power2.out" },
        0,
      );

      timeline.to(
        origin,
        { autoAlpha: 0, scale: 0.6, duration: 1.2, ease: "power1.in" },
        Math.max(0.9, total - 1.6),
      );

      const setups = photos.map((el, i) => {
        const { rot, depth, at } = PHOTOS[i];
        const kick = rot >= 0 ? TUNNEL.kick : -TUNNEL.kick;

        const apply = (p: number) => {
          const fadeIn = smooth(clamp01(p / TUNNEL.fadeIn));
          const fadeOut = smooth(
            clamp01((p - (1 - TUNNEL.fadeOut)) / TUNNEL.fadeOut),
          );
          const settle = 1 - smooth(clamp01(p / 0.6));

          gsap.set(el, {
            z: zAt(p) + depth,
            autoAlpha: fadeIn * (1 - fadeOut),
            rotation: rot + kick * settle,
          });
        };

        const t0 = at - TUNNEL.warmup;
        const startP = t0 < 0 ? clamp01(-t0 / TUNNEL.life) : 0;
        const proxy = { p: startP };

        timeline.fromTo(
          proxy,
          { p: startP },
          {
            p: 1,
            duration: TUNNEL.life * (1 - startP),
            ease: "none",
            onUpdate: () => apply(proxy.p),
          },
          Math.max(0, t0),
        );

        return { apply, startP };
      });

      updateOrigin();
      setups.forEach(({ apply, startP }) => apply(startP));

      timeline.to({}, { duration: 0.0001 }, total);
    }, section);

    const onPointerMove = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;

      gsap.to(stage, {
        "--px": nx * TUNNEL.parallax,
        "--py": ny * TUNNEL.parallax,
        duration: 1.2,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    if (!reduceMotion && finePointer) {
      section.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    return () => {
      section.removeEventListener("pointermove", onPointerMove);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="moments"
      className="tunnel"
      aria-label="Galeri foto kegiatan"
    >
      <div ref={stageRef} className="tunnel__stage">
        <div ref={originRef} className="tunnel__origin" aria-hidden="true">
          <span className="tunnel__origin-ring" />
          <span className="tunnel__origin-dot" />
        </div>

        {PHOTOS.map((photo, i) => (
          <div
            key={photo.src}
            ref={(el) => {
              photoRefs.current[i] = el;
            }}
            className="tunnel__photo"
            style={
              {
                left: `${photo.x}%`,
                top: `${photo.y}%`,
                zIndex: 1000 + photo.depth - i,
                "--w": PHOTO_W,
              } as React.CSSProperties
            }
          >
            <div className="tunnel__float">
              <div
                className="tunnel__card"
                style={{ aspectRatio: String(PHOTO_RATIO) }}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  onError={(event) => {
                    event.currentTarget
                      .closest(".tunnel__card")
                      ?.classList.add("is-missing");
                  }}
                />

                <span className="tunnel__placeholder" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PhotoTunnel;
