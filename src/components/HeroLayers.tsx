import React from 'react';

export const SkyArtwork: React.FC = () => (
  <svg
    className="hero__svg hero__svg--sky"
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="skyBase" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#05080E" />
        <stop offset="32%" stopColor="#0B121D" />
        <stop offset="68%" stopColor="#162230" />
        <stop offset="100%" stopColor="#233039" />
      </linearGradient>
      <radialGradient id="horizonGlow" cx="50%" cy="62%" r="52%">
        <stop offset="0%" stopColor="#C3D6A6" stopOpacity="0.22" />
        <stop offset="38%" stopColor="#7A948A" stopOpacity="0.11" />
        <stop offset="75%" stopColor="#172330" stopOpacity="0.04" />
        <stop offset="100%" stopColor="#080B12" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="moonAura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F3F4EE" stopOpacity="0.88" />
        <stop offset="28%" stopColor="#C3D6A6" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#C3D6A6" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="skyMistBand" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#0C131D" stopOpacity="0" />
        <stop offset="50%" stopColor="#C3D6A6" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#0C131D" stopOpacity="0" />
      </linearGradient>
    </defs>

    <rect width="1600" height="900" fill="url(#skyBase)" />
    <rect width="1600" height="900" fill="url(#horizonGlow)" />

    {/* Subtle distant stars in upper twilight sky */}
    <g fill="#F3F4EE">
      <circle cx="180" cy="115" r="1.1" opacity="0.45" />
      <circle cx="290" cy="78" r="0.8" opacity="0.35" />
      <circle cx="430" cy="160" r="1" opacity="0.3" />
      <circle cx="540" cy="92" r="1.2" opacity="0.4" />
      <circle cx="675" cy="130" r="0.9" opacity="0.28" />
      <circle cx="910" cy="84" r="1.1" opacity="0.38" />
      <circle cx="1050" cy="148" r="0.9" opacity="0.32" />
      <circle cx="1195" cy="96" r="1.3" opacity="0.45" />
      <circle cx="1340" cy="175" r="0.85" opacity="0.3" />
      <circle cx="1455" cy="110" r="1.1" opacity="0.4" />
      <circle cx="360" cy="235" r="0.75" opacity="0.22" />
      <circle cx="1140" cy="220" r="0.8" opacity="0.25" />
      <circle cx="780" cy="65" r="1" opacity="0.35" />
    </g>

    {/* Pale celestial glow centered above the alpine valley */}
    <circle cx="800" cy="390" r="190" fill="url(#moonAura)" opacity="0.52" />
    <circle cx="800" cy="390" r="24" fill="#F3F4EE" opacity="0.72" />

    {/* Soft high-altitude cloud streaks */}
    <ellipse cx="420" cy="300" rx="340" ry="18" fill="url(#skyMistBand)" opacity="0.65" />
    <ellipse cx="1160" cy="340" rx="380" ry="22" fill="url(#skyMistBand)" opacity="0.5" />
  </svg>
);

export const MountainArtwork: React.FC = () => (
  <svg
    className="hero__svg hero__svg--mountains"
    viewBox="0 0 1600 680"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="farRidge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1D2B38" />
        <stop offset="100%" stopColor="#0E151F" />
      </linearGradient>
      <linearGradient id="midRidge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#151F2B" />
        <stop offset="100%" stopColor="#0B1018" />
      </linearGradient>
      <linearGradient id="nearRidge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0F1620" />
        <stop offset="100%" stopColor="#080B12" />
      </linearGradient>
      <linearGradient id="valleyMist" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#C3D6A6" stopOpacity="0" />
        <stop offset="50%" stopColor="#B8CBB0" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#0B1018" stopOpacity="0" />
      </linearGradient>
    </defs>

    {/* Distant Alpine Ridge */}
    <path
      d="M-60 440 L110 315 L235 360 L380 230 L515 310 L655 245 L795 345 L930 225 L1085 320 L1240 205 L1410 310 L1560 250 L1660 330 L1660 680 L-60 680 Z"
      fill="url(#farRidge)"
    />
    {/* Distant ridge subtle moonlight rim */}
    <path
      d="M380 230 L515 310 L655 245 L795 345 L930 225 L1085 320 L1240 205"
      fill="none"
      stroke="#C3D6A6"
      strokeOpacity="0.22"
      strokeWidth="1.5"
    />

    {/* Atmospheric Valley Mist */}
    <rect x="0" y="290" width="1600" height="190" fill="url(#valleyMist)" />

    {/* Mid Jagged Peaks */}
    <path
      d="M-40 500 L85 390 L215 445 L335 310 L460 410 L585 345 L710 440 L835 365 L965 445 L1120 305 L1265 415 L1415 335 L1640 465 L1640 680 L-40 680 Z"
      fill="url(#midRidge)"
    />
    {/* Facet shadow & ridge lines for depth */}
    <path d="M335 310 L395 455 L460 410 Z" fill="#0B1018" opacity="0.55" />
    <path d="M1120 305 L1175 460 L1265 415 Z" fill="#0B1018" opacity="0.55" />
    <path
      d="M85 390 L215 445 L335 310 L460 410 M710 440 L835 365 L965 445 L1120 305"
      fill="none"
      stroke="#F3F4EE"
      strokeOpacity="0.12"
      strokeWidth="1.2"
    />

    {/* Second Mist Veil */}
    <rect x="0" y="385" width="1600" height="160" fill="url(#valleyMist)" opacity="0.8" />

    {/* Near Foothills framing the saddle */}
    <path
      d="M-40 540 L170 420 L345 495 L535 455 L695 520 L895 525 L1065 450 L1255 495 L1465 400 L1640 510 L1640 680 L-40 680 Z"
      fill="url(#nearRidge)"
    />
    <path
      d="M170 420 L345 495 L535 455 M1065 450 L1255 495 L1465 400"
      fill="none"
      stroke="#C3D6A6"
      strokeOpacity="0.16"
      strokeWidth="1"
    />
  </svg>
);

export const GroundArtwork: React.FC = () => (
  <svg
    className="hero__svg hero__svg--ground"
    viewBox="0 0 1600 340"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="groundSlope" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#121923" />
        <stop offset="35%" stopColor="#0B0F17" />
        <stop offset="100%" stopColor="#080B12" />
      </linearGradient>
      <linearGradient id="groundEdge" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#C3D6A6" stopOpacity="0.06" />
        <stop offset="50%" stopColor="#C3D6A6" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#C3D6A6" stopOpacity="0.06" />
      </linearGradient>
    </defs>

    {/* Upper ridge backslope behind the plateau */}
    <path
      d="M-40 165 L240 120 L510 148 L720 112 L880 112 L1110 145 L1390 108 L1640 155 L1640 340 L-40 340 Z"
      fill="#0D121B"
    />

    {/* Main rocky outcrop plateau where the figure stands (crest around y=112..126 at center) */}
    <path
      d="M-40 210 L195 168 L410 185 L620 132 L735 122 L870 124 L995 142 L1210 180 L1430 154 L1640 198 L1640 340 L-40 340 Z"
      fill="url(#groundSlope)"
    />

    {/* Subtle basalt rock facets */}
    <path d="M410 185 L620 132 L680 235 L490 280 Z" fill="#090D14" opacity="0.65" />
    <path d="M870 124 L995 142 L1065 260 L840 250 Z" fill="#090D14" opacity="0.58" />
    <path d="M195 168 L310 265 L110 290 Z" fill="#080B12" opacity="0.5" />

    {/* Subtle moonlight rim along the plateau crest */}
    <path
      d="M195 168 L410 185 L620 132 L735 122 L870 124 L995 142 L1210 180 L1430 154"
      fill="none"
      stroke="url(#groundEdge)"
      strokeWidth="1.6"
    />

    {/* Sparse alpine grass silhouettes along outer slopes */}
    <g stroke="#080B12" strokeWidth="2.2" strokeLinecap="round" fill="none">
      <path d="M240 175 L234 156 M246 176 L248 154 M252 177 L260 160" />
      <path d="M545 152 L539 135 M551 151 L553 133 M557 151 L564 138" />
      <path d="M1040 152 L1035 136 M1046 153 L1049 134 M1052 154 L1060 140" />
      <path d="M1355 164 L1349 144 M1361 163 L1364 143 M1367 163 L1375 147" />
    </g>

    {/* Soft seamless bottom fade into #080B12 */}
    <rect x="0" y="250" width="1600" height="90" fill="url(#groundSlope)" opacity="0.85" />
  </svg>
);

export const FigureArtwork: React.FC = () => (
  <svg
    className="hero__svg hero__svg--figure"
    viewBox="0 0 240 480"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="coatGrad" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#1B2430" />
        <stop offset="55%" stopColor="#0F151E" />
        <stop offset="100%" stopColor="#090D14" />
      </linearGradient>
      <linearGradient id="trouserGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0E131B" />
        <stop offset="100%" stopColor="#070A10" />
      </linearGradient>
      <radialGradient id="bootShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#04060A" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#04060A" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Ground contact shadow under boots */}
    <ellipse cx="122" cy="456" rx="54" ry="11" fill="url(#bootShadow)" />

    {/* Left leg (back, planted) */}
    <path
      d="M95 275 L88 360 L82 436 L104 438 L113 356 L118 280 Z"
      fill="url(#trouserGrad)"
    />
    {/* Right leg (forward slight stance) */}
    <path
      d="M122 276 L133 358 L139 442 L162 444 L156 355 L147 274 Z"
      fill="#0B0F16"
    />

    {/* Boots */}
    <path d="M77 434 L106 434 L108 453 L71 453 C71 444, 74 437, 77 434 Z" fill="#070A0F" />
    <path d="M137 440 L165 440 L174 456 L135 456 Z" fill="#070A0F" />

    {/* Structured field coat / jacket torso */}
    <path
      d="M84 114 C94 103, 142 103, 154 116 L166 186 L159 294 C136 300, 102 299, 80 290 L74 188 Z"
      fill="url(#coatGrad)"
    />
    {/* Subtle coat fold & shadow */}
    <path d="M118 122 L120 292" stroke="#080B12" strokeOpacity="0.65" strokeWidth="2.5" />
    <path d="M145 148 L149 278" stroke="#080B12" strokeOpacity="0.45" strokeWidth="2" />

    {/* Left arm (relaxed, hand near pocket) */}
    <path
      d="M84 116 C69 130, 64 176, 68 222 L86 226 L91 155 Z"
      fill="#121923"
    />
    {/* Right arm (slightly angled, natural posture) */}
    <path
      d="M154 118 C170 136, 175 182, 169 224 L152 222 L149 152 Z"
      fill="#101721"
    />

    {/* Collar / scarf */}
    <path
      d="M99 102 C110 95, 132 95, 141 103 L147 122 C131 128, 109 128, 94 121 Z"
      fill="#161E29"
    />

    {/* Neck & head (three-quarter rear-side profile looking out at peaks) */}
    <rect x="110" y="82" width="20" height="22" rx="6" fill="#141B25" />
    <path
      d="M100 54 C100 32, 139 30, 142 54 C144 74, 134 90, 118 90 C105 90, 99 75, 100 54 Z"
      fill="#111720"
    />
    {/* Hair silhouette */}
    <path
      d="M97 58 C95 36, 114 24, 133 28 C146 31, 148 47, 143 60 C138 50, 126 45, 114 48 C105 51, 102 60, 100 68 C97 65, 97 61, 97 58 Z"
      fill="#0A0E14"
    />

    {/* Atmospheric moonlight rim highlights matching sky light source */}
    <path
      d="M102 40 C112 27, 134 27, 142 42"
      stroke="#C3D6A6"
      strokeOpacity="0.48"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M86 114 C96 105, 140 105, 154 116"
      stroke="#C3D6A6"
      strokeOpacity="0.42"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M71 132 C66 156, 65 186, 68 214"
      stroke="#F3F4EE"
      strokeOpacity="0.22"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    <path
      d="M162 128 C170 152, 172 184, 169 216"
      stroke="#C3D6A6"
      strokeOpacity="0.28"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);

export const ForegroundLeftArtwork: React.FC = () => (
  <svg
    className="hero__svg hero__svg--fg"
    viewBox="0 0 700 900"
    preserveAspectRatio="xMinYMid slice"
    fill="none"
    aria-hidden="true"
  >
    {/* Dark pine branch & cliffside foliage framing the left edge */}
    <path
      d="M-30 -20 C90 40, 185 95, 290 135 C230 148, 175 152, 110 142 C180 185, 250 218, 330 236 C250 250, 175 245, 95 228 C165 275, 210 315, 255 345 C165 340, 85 310, 20 275 L-30 330 Z"
      fill="#05070C"
    />
    {/* Fine pine needle clusters top-left */}
    <g stroke="#05070C" strokeWidth="3.5" strokeLinecap="round">
      <path d="M165 88 L215 62 M185 96 L245 78 M205 104 L268 95 M230 118 L295 112" />
      <path d="M140 156 L205 154 M170 170 L240 176 M200 188 L272 198 M235 208 L315 218" />
      <path d="M105 240 L175 256 M135 260 L212 280 M162 280 L238 308" />
    </g>
    {/* Subtle sage rim catchlight on inner branch tips */}
    <path
      d="M210 105 C242 118, 275 129, 290 135 M235 208 C272 220, 305 230, 330 236"
      stroke="#C3D6A6"
      strokeOpacity="0.16"
      strokeWidth="1.2"
    />
    {/* Lower-left alpine bush & silhouetted conifers */}
    <path
      d="M-40 920 L-40 520 C20 545, 78 595, 130 655 C175 708, 225 765, 310 835 L395 920 Z"
      fill="#04060A"
    />
    <path
      d="M95 920 L135 615 L178 725 L198 690 L255 920 Z"
      fill="#06090F"
    />
  </svg>
);

export const ForegroundRightArtwork: React.FC = () => (
  <svg
    className="hero__svg hero__svg--fg"
    viewBox="0 0 700 900"
    preserveAspectRatio="xMaxYMid slice"
    fill="none"
    aria-hidden="true"
  >
    {/* Overhanging right canopy branch */}
    <path
      d="M730 -10 C610 55, 515 110, 415 148 C475 160, 535 162, 595 150 C520 198, 455 228, 385 248 C465 262, 540 255, 610 236 C545 282, 495 322, 455 352 C540 342, 615 315, 680 282 L730 340 Z"
      fill="#05070C"
    />
    <g stroke="#05070C" strokeWidth="3.5" strokeLinecap="round">
      <path d="M535 92 L485 68 M515 102 L455 86 M490 112 L428 104 M465 126 L402 122" />
      <path d="M555 164 L492 162 M528 178 L460 184 M496 196 L426 206 M465 214 L390 226" />
      <path d="M590 248 L520 264 M560 268 L486 288 M530 288 L462 315" />
    </g>
    <path
      d="M490 112 C456 125, 430 140, 415 148 M465 214 C430 228, 405 240, 385 248"
      stroke="#C3D6A6"
      strokeOpacity="0.16"
      strokeWidth="1.2"
    />
    {/* Tall right-edge conifer & cliff silhouette */}
    <path
      d="M740 920 L740 450 C675 495, 620 565, 565 645 C515 715, 455 785, 375 860 L315 920 Z"
      fill="#04060A"
    />
    <path
      d="M610 920 L555 565 L515 680 L490 645 L435 920 Z"
      fill="#06090F"
    />
  </svg>
);
