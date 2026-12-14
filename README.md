# Yasril — Editorial Portfolio

A dark, cinematic, editorial-style personal portfolio built with React, TypeScript, Vite, GSAP, ScrollTrigger, and modern CSS. Designed around a multi-layered twilight landscape hero with choreographed scroll storytelling, fluid typography, and a centralized data model (`src/data/portfolio.ts`).

---

## Technology Stack

- **React 19** + **TypeScript 5**
- **Vite 6** (build & dev server)
- **GSAP 3** + **ScrollTrigger** (pinned 5-stage hero choreography & subtle section reveals)
- **Standard Modern CSS** (`variables.css`, `global.css`, scoped section stylesheets, CSS `clamp()`)
- **Lucide React** (minimal vector icons)
- **Google Fonts**: `Space Grotesk` (headings & display) and `Manrope` (body text)

---

## Installation & Development Commands

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```

3. Type-check and build for production:
   ```bash
   npm run build
   ```

4. Preview the production build locally:
   ```bash
   npm run preview
   ```

---

## Project Structure

```text
public/
  images/                  # Local SVG/raster assets (project artworks, portrait, certificates)
src/
  components/
    Footer.tsx / .css      # Minimal footer with dynamic year & back-to-top
    HeroLayers.tsx         # Independent SVG landscape layers (sky, mountains, ground, figure, foliage)
    Navbar.tsx / .css      # Scroll-adaptive navigation bar & mobile editorial drawer
    ProjectCard.tsx / .css # Alternating project showcase row
    SectionLabel.tsx / .css
  data/
    portfolio.ts           # Central editable data file for all personal & portfolio content
  hooks/
    useSectionReveal.ts    # GSAP ScrollTrigger reveal hook respecting prefers-reduced-motion
  sections/
    Hero.tsx / .css        # Pinned multi-layer scroll choreography
    About.tsx / .css       # Two-column editorial bio & portrait frame with topographic contours
    Projects.tsx / .css    # Selected Works showcase
    Skills.tsx / .css      # Categorized skills matrix (no fake percentages)
    Journey.tsx / .css     # Filterable Education & Experience timeline
    Certificates.tsx / .css# Credentials gallery & editable empty state
    Contact.tsx / .css     # Direct mailto, clipboard copy, and social links
  styles/
    variables.css          # Color palette, fluid typography scale, spacing & motion tokens
    global.css             # Reset, utilities, accessibility helpers & reduced-motion rules
  App.tsx
  main.tsx
```

---

## Customizing Content

### 1. Editing Personal Information
Open `src/data/portfolio.ts` and update `portfolioData`:
- `identity`: update `monogram`, `firstName`, `fullName`, `role`, `location`, `heroTitle`, `heroEyebrow`, and `heroSubtitle`.
- `about`: replace `headline`, `primaryBio`, `secondaryBio`, and set `isPlaceholder: false`.
- `skills`, `journey`, `contact`: replace placeholder entries and set `isPlaceholder: false`.

### 2. Replacing Images
- Place your image files (e.g., `portrait.jpg`, `project-1.webp`, `cert-1.png`) inside `public/images/`.
- Reference them in `src/data/portfolio.ts`:
  - Portrait: set `about.portraitImage: '/images/portrait.jpg'`.
  - Projects: update `projects.items[i].image` and `imageAlt`.
  - Hero layers: you can swap any SVG component in `src/components/HeroLayers.tsx` for transparent PNG/WebP `<img />` layers while keeping the same outer positioning and inner GSAP animation wrappers.

### 3. Adding Projects & Certificates
- **Projects**: append a new `ProjectItem` object to `portfolioData.projects.items` with `title`, `category`, `year`, `description`, `stack`, `image`, `imageAlt`, `liveUrl`, and `sourceUrl`.
- **Certificates**: add `CertificateItem` entries to `portfolioData.certificates.items`. When the array is empty (`[]`), the section automatically displays a structured empty state instead of fabricated awards.

### 4. Changing Colors & Typography
Edit `src/styles/variables.css`:
- Colors: `--bg-deep` (`#080B12`), `--bg-elevated` (`#0C1017`), `--text-primary` (`#F3F4EE`), `--accent-sage` (`#C3D6A6`), `--text-secondary` (`#92999A`).
- Fonts: update `--font-display` and `--font-body` in `src/styles/variables.css` alongside the `<link>` font import in `index.html`.

---

## GSAP Hero Scroll Animation

The Hero (`src/sections/Hero.tsx`) uses **6 independent visual layers** inside a pinned `100svh` stage (`pin: true`, `pinSpacing: true`) organized with GSAP timeline labels:

1. **Layer order & depth**: Sky (`z: 1`) -> Mountains (`z: 2`) -> Portfolio Typography (`z: 3`) -> Ground plateau (`z: 4`) -> Human figure standing atop the plateau (`z: 5`) -> Foreground foliage (`z: 6`). Because the figure is above the typography (`z: 5 > z: 3`) and above the ground (`z: 5 > z: 4`), the figure naturally overlaps the large display title while remaining grounded on the ridge.
2. **Nested wrappers**: Outer `.hero__pos--*` elements manage responsive CSS positioning (including `translateX(-50%)` centering on the figure), while inner `.hero__anim--*` elements receive GSAP transforms so layout and animation transforms never conflict.
3. **Scroll stages**:
   - `foreground-exit`: Left and right foliage silhouettes scale up and exit outward over a short scroll span while the initial scroll cue fades.
   - `typography-reveal`: The large `YASRIL` title rises smoothly into place behind the human figure.
   - `landscape-move`: Mountains, ground, and figure move slightly upward and scale gently for depth parallax.
   - `shared-ascent`: The shared `.hero__world` wrapper moves typography, figure, ground, and mountains upward together so the figure preserves its overlap with the text.
   - `about-transition`: The landscape continues upward while the sky deepens toward `#080B12`, transitioning seamlessly into `#about`.

---

## Responsive Behavior & Accessibility

- Uses `gsap.matchMedia()` to shorten scroll travel and reduce scale factors on screens `< 768px`.
- Respects `prefers-reduced-motion: reduce`: disables the pinned scroll scrub and section reveal animations, presenting the complete hero composition statically.
- Prevents horizontal overflow using `overflow-x: clip` (preserving ScrollTrigger pinning).
- Includes skip-to-content navigation, semantic landmarks, keyboard-accessible mobile drawer (`Escape` to close), and descriptive `alt` attributes.
