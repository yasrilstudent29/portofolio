import React, { useEffect, useRef } from "react";
import "./TopographicBackground.css";

interface Bubble {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
  strength: number;
}

// Posisi dan karakter setiap area gelembung.
const BUBBLES: Bubble[] = [
  {
    x: 0.08,
    y: 0.15,
    radiusX: 0.23,
    radiusY: 0.3,
    phase: 0.2,
    speed: 0.1,
    driftX: 0.025,
    driftY: 0.02,
    strength: 0.95,
  },
  {
    x: 0.35,
    y: 0.17,
    radiusX: 0.24,
    radiusY: 0.28,
    phase: 1.4,
    speed: 0.085,
    driftX: 0.025,
    driftY: 0.025,
    strength: 0.95,
  },
  {
    x: 0.72,
    y: 0.16,
    radiusX: 0.25,
    radiusY: 0.29,
    phase: 2.5,
    speed: 0.09,
    driftX: 0.03,
    driftY: 0.018,
    strength: 0.95,
  },
  {
    x: 0.96,
    y: 0.38,
    radiusX: 0.23,
    radiusY: 0.3,
    phase: 3.2,
    speed: 0.075,
    driftX: 0.02,
    driftY: 0.025,
    strength: 0.9,
  },
  {
    x: 0.12,
    y: 0.73,
    radiusX: 0.25,
    radiusY: 0.3,
    phase: 4.1,
    speed: 0.095,
    driftX: 0.025,
    driftY: 0.02,
    strength: 0.9,
  },
  {
    x: 0.43,
    y: 0.75,
    radiusX: 0.26,
    radiusY: 0.31,
    phase: 5.0,
    speed: 0.08,
    driftX: 0.02,
    driftY: 0.025,
    strength: 0.95,
  },
  {
    x: 0.79,
    y: 0.77,
    radiusX: 0.24,
    radiusY: 0.3,
    phase: 5.8,
    speed: 0.09,
    driftX: 0.025,
    driftY: 0.02,
    strength: 0.95,
  },
];

// Tingkat kontur. Semakin banyak level, semakin banyak garis yang terbentuk.
const CONTOUR_LEVELS = [0.18, 0.25, 0.32, 0.39, 0.46, 0.53, 0.6, 0.67];

export const TopographicBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });

    if (!canvas || !context) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let cellSize = 14;

    let columns = 0;
    let rows = 0;
    let values = new Float32Array(0);

    let animationFrame = 0;
    let lastFrame = 0;

    // Hitung nilai permukaan virtual pada satu titik.
    const getFieldValue = (x: number, y: number, time: number): number => {
      let value =
        0.13 +
        0.035 * Math.sin(x * 9 + time * 0.1) * Math.cos(y * 7 - time * 0.09);

      BUBBLES.forEach((bubble) => {
        const phase = time * bubble.speed + bubble.phase;

        // Pusat gelembung bergerak sangat perlahan.
        const centerX = bubble.x + Math.sin(phase) * bubble.driftX;

        const centerY = bubble.y + Math.cos(phase * 0.8) * bubble.driftY;

        // Ukuran gelembung sedikit mengembang dan mengecil.
        const radiusX = bubble.radiusX * (1 + 0.025 * Math.sin(phase * 0.7));

        const radiusY = bubble.radiusY * (1 + 0.025 * Math.cos(phase * 0.6));

        const dx = (x - centerX) / radiusX;
        const dy = (y - centerY) / radiusY;

        const distance = dx * dx + dy * dy;

        value += bubble.strength * Math.exp(-2.4 * distance);
      });

      return value;
    };

    // Atur ukuran Canvas mengikuti viewport.
    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      // Batasi resolusi agar tetap ringan.
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      cellSize = width < 640 ? 12 : 14;

      columns = Math.ceil(width / cellSize) + 1;
      rows = Math.ceil(height / cellSize) + 1;

      values = new Float32Array(columns * rows);

      drawContours(lastFrame / 1000);
    };

    const drawContours = (time: number) => {
      if (!width || !height) return;

      context.clearRect(0, 0, width, height);

      // Tahap pertama: hitung seluruh permukaan virtual.
      for (let row = 0; row < rows; row++) {
        const y = Math.min(row * cellSize, height);
        const normalizedY = y / height;

        for (let column = 0; column < columns; column++) {
          const x = Math.min(column * cellSize, width);
          const normalizedX = x / width;

          const index = row * columns + column;

          values[index] = getFieldValue(normalizedX, normalizedY, time);
        }
      }

      // Tahap kedua: gambar garis berdasarkan level kontur.
      CONTOUR_LEVELS.forEach((level, levelIndex) => {
        context.beginPath();

        context.lineWidth = 1;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.strokeStyle = "#F3F4EE";
        context.globalAlpha = 0.4 + levelIndex * 0.025;

        for (let row = 0; row < rows - 1; row++) {
          const y = Math.min(row * cellSize, height);
          const nextY = Math.min((row + 1) * cellSize, height);
          const cellHeight = nextY - y;

          for (let column = 0; column < columns - 1; column++) {
            const x = Math.min(column * cellSize, width);
            const nextX = Math.min((column + 1) * cellSize, width);
            const cellWidth = nextX - x;

            const index = row * columns + column;

            // Empat sudut pada setiap kotak.
            const topLeft = values[index];
            const topRight = values[index + 1];
            const bottomLeft = values[index + columns];
            const bottomRight = values[index + columns + 1];

            // Periksa apakah garis melewati setiap sisi.
            const topCross = topLeft < level !== topRight < level;

            const rightCross = topRight < level !== bottomRight < level;

            const bottomCross = bottomLeft < level !== bottomRight < level;

            const leftCross = topLeft < level !== bottomLeft < level;

            const totalCross =
              Number(topCross) +
              Number(rightCross) +
              Number(bottomCross) +
              Number(leftCross);

            if (totalCross === 0) continue;

            // Titik perpotongan pada sisi atas.
            let topX = 0;
            let topY = 0;

            if (topCross) {
              const ratio = (level - topLeft) / (topRight - topLeft);

              topX = x + ratio * cellWidth;
              topY = y;
            }

            // Titik perpotongan pada sisi kanan.
            let rightX = 0;
            let rightY = 0;

            if (rightCross) {
              const ratio = (level - topRight) / (bottomRight - topRight);

              rightX = nextX;
              rightY = y + ratio * cellHeight;
            }

            // Titik perpotongan pada sisi bawah.
            let bottomX = 0;
            let bottomY = 0;

            if (bottomCross) {
              const ratio = (level - bottomLeft) / (bottomRight - bottomLeft);

              bottomX = x + ratio * cellWidth;
              bottomY = nextY;
            }

            // Titik perpotongan pada sisi kiri.
            let leftX = 0;
            let leftY = 0;

            if (leftCross) {
              const ratio = (level - topLeft) / (bottomLeft - topLeft);

              leftX = x;
              leftY = y + ratio * cellHeight;
            }

            if (totalCross === 2) {
              // Hubungkan dua titik yang berpotongan.
              let firstX = 0;
              let firstY = 0;
              let secondX = 0;
              let secondY = 0;
              let found = 0;

              const addPoint = (pointX: number, pointY: number) => {
                if (found === 0) {
                  firstX = pointX;
                  firstY = pointY;
                } else {
                  secondX = pointX;
                  secondY = pointY;
                }

                found++;
              };

              if (topCross) addPoint(topX, topY);
              if (rightCross) addPoint(rightX, rightY);
              if (bottomCross) addPoint(bottomX, bottomY);
              if (leftCross) addPoint(leftX, leftY);

              context.moveTo(firstX, firstY);
              context.lineTo(secondX, secondY);
            }

            if (totalCross === 4) {
              // Penanganan pola perpotongan empat sisi.
              const centerValue =
                (topLeft + topRight + bottomLeft + bottomRight) / 4;

              if (centerValue >= level) {
                context.moveTo(topX, topY);
                context.lineTo(rightX, rightY);

                context.moveTo(bottomX, bottomY);
                context.lineTo(leftX, leftY);
              } else {
                context.moveTo(topX, topY);
                context.lineTo(leftX, leftY);

                context.moveTo(rightX, rightY);
                context.lineTo(bottomX, bottomY);
              }
            }
          }
        }

        context.stroke();
      });

      context.globalAlpha = 1;
    };

    const handleResize = () => {
      resizeCanvas();
    };

    const animate = (timestamp: number) => {
      // Batasi proses gambar sekitar 30 FPS.
      if (timestamp - lastFrame >= 33) {
        lastFrame = timestamp;
        drawContours(timestamp / 1000);
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    resizeCanvas();

    window.addEventListener("resize", handleResize);

    // Mode normal: animasi terus bergerak.
    // Reduced motion: hanya tampilkan gambar statis.
    if (!prefersReducedMotion) {
      animationFrame = window.requestAnimationFrame(animate);
    }

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="topographic-background" aria-hidden="true">
      <canvas ref={canvasRef} className="topographic-background__canvas" />
    </div>
  );
};
