# ARSH.DEV — Brand Assets & Logo Architecture

This directory contains the production vector assets for **ARSH.DEV**.

---

## 1. Asset Manifest

| File | Purpose | Colorway | ViewBox |
| :--- | :--- | :--- | :--- |
| `wordmark-light.svg` | Primary logo for light backgrounds (`#E8E4E0`) | Dark stone `#1A1818` + Terracotta dot `#B55225` | `0 0 240 48` |
| `wordmark-dark.svg` | Primary logo for dark backgrounds (`#1A1818`) | Light stone `#E8E4E0` + Soft terracotta dot `#F29668` | `0 0 240 48` |
| `wordmark.svg` | System-adaptive logo (CSS `@media prefers-color-scheme`) | Switches dynamically | `0 0 240 48` |
| `icon-light.svg` | Arched Door brand mark for light backgrounds | Dark stone `#1A1818` + Brass lever `#C99742` | `0 0 48 48` |
| `icon-dark.svg` | Arched Door brand mark for dark backgrounds | Light stone `#E8E4E0` + Brass lever `#E5B96E` | `0 0 48 48` |
| `icon.svg` | System-adaptive brand mark | Switches dynamically | `0 0 48 48` |

---

## 2. Construction Details (For Designers)

### Wordmark
- **Typography:** Set in **Onest** (Variable or Static: Bold 800 for `ARSH` and SemiBold 600 for `DEV`).
- **Letter Spacing / Tracking:** `-0.035em` (`-35` in Figma / Illustrator tracking).
- **The Pivot Dot:** The period `.` between `ARSH` and `DEV` is mapped with `id="brand-dot"`. In Figma or Illustrator, this element can be selected individually to apply any of the 5 discipline accent colors (Web Cobalt, Video Wine, Graphic Terracotta, App Forest, Marketing Amber).

### Icon (The Arched Door)
- **Geometry:** 48x48 pixel grid.
- **Arch Radius:** Outer casing is an exact 14px radius semicircular Roman arch (`r = 12-14px`), transitioning into vertical jambs.
- **Flutes:** Three vertical grooved lines (`stroke-width: 1.25px`, `opacity: 0.32`) mirroring the signature fluted doors section of the website.
- **Hardware:** Brass lever handle (`#C99742` / `#E5B96E`) positioned at ergonomic height (26px from top), featuring a round escutcheon pivot.

---

## 3. How to Edit in Figma or Adobe Illustrator

1. **In Figma:**
   - Drag and drop `wordmark.svg` or `icon.svg` directly onto your canvas.
   - For live typography, install the Google Font **Onest** on your system.
   - To outline paths for print, select the text layer and press `Ctrl + Shift + O` (`Cmd + Shift + O` on macOS).
2. **In Adobe Illustrator:**
   - Open `wordmark.svg` directly.
   - All layers and groupings (`brand-arsh`, `brand-dot`, `brand-dev`) are preserved in the SVG DOM.
   - To export production SVGs, use **File > Export > Export As... > SVG**, checking **"Use Artboards"** and setting Decimal Precision to `2` or `3`.
