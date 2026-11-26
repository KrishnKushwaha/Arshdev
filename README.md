# ARSH.DEV — Creative & Technical Agency Portfolio

A high-end, single-page interactive agency portfolio built with **Vite, React, Tailwind CSS, GSAP, Framer Motion, and Lenis**.

Visitors scroll to a wall of four doors (**Web Development, Video Editing, Graphic Design, App Development**), open one with spring physics, travel through it into a full-screen service room with custom work showcases, and can book the studio directly from within that room.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
# If using Windows PowerShell with script restriction:
npm.cmd install

# Or standard terminal:
npm install
```

### 2. Run Local Development Server
```bash
npm.cmd run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Build for Production
```bash
npm.cmd run build
npm.cmd run preview
```

---

## 🎨 Editing Services & Portfolio Work

All content is centralized in **one single file**:
📂 `src/data/works.js`

- **Agency Details:** Name, email (`kushwahakrishnakant61@gmail.com`), socials.
- **Doors & Services:** Order, door colors, taglines, intro copy.
- **Projects Showcase:**
  - **Web Development:** Live link, browser screenshot, tech tools.
  - **Video Editing:** Video `.mp4` URL (preview on hover), poster still, editing tools.
  - **Graphic Design:** Artwork thumbnail, lightbox preview, design tools.
  - **App Development:** Multi-screen phone mockup, screens array, stack tools.

To replace the SVG placeholder visuals with real files, place your images in `/public/works/` and update the `thumb:` or `poster:` path in `src/data/works.js` (e.g. `thumb: '/works/my-site.jpg'`).

---

## ✉️ Setting Up Email Delivery (Resend)

Whenever you are ready to receive live emails for submissions:

1. Create a free account at [Resend.com](https://resend.com) and get an API key.
2. In your deployment dashboard (Netlify / Vercel), add the following environment variable:
   ```env
   RESEND_API_KEY=re_your_api_key_here
   TO_EMAIL=kushwahakrishnakant61@gmail.com
   FROM_EMAIL=onboarding@resend.dev
   ```
3. When `RESEND_API_KEY` is not set (e.g., during local design iteration), the site runs in simulated mode and logs submission data smoothly.

---

## 🌐 Deploying to Netlify

### Option A: Drag & Drop (Easiest, No Git required)
1. Run `npm.cmd run build` to generate the `dist` folder.
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
3. Drag and drop the `dist/` folder into Netlify.

### Option B: Netlify CLI
```bash
npx netlify-cli deploy --prod --dir=dist
```

### Option C: Git Repository
Connect your GitHub repository to Netlify:
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Functions directory:** `netlify/functions`

---

## 🛠️ Features & Architecture

- **Preloader:** Stacked pill badges with 000–100 progress counter.
- **Theme Crossfade:** GPU-accelerated View Transitions API between Warm Stone (`#E8E4E0`) and Charcoal (`#1A1818`).
- **Verlet Pull Cord:** Tactile physics pull cord in top-right corner to toggle themes.
- **3D Desk Calendar:** Flipping perpetual calendar cycling through Websites, Videos, Brands, Apps.
- **Doors Experience:** Arched fluted doors with brass nameplates and levers, spring-physics swing, hover focus mode, and mobile pinned carousel.
- **Deep Linking:** Hash routing (`#web`, `#video`, `#graphic`, `#app`) allowing direct links to any service room.
- **Accessible & Responsive:** Full keyboard support (Enter/Space to open, Esc to close), ARIA landmarks, and reduced-motion fallback.
