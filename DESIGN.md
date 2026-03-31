# Design System Strategy: The Luminescent Laboratory

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Digital Curator."** 

We are moving away from the cluttered, data-heavy aesthetics of traditional health apps. Instead, we are building a high-end, editorial experience that feels like a futuristic laboratory—precise, clean, and deeply immersive. The "Digital Curator" uses intentional asymmetry and overlapping "glass" layers to guide the eye, breaking the rigid, boxed-in feel of standard dashboards. We don't just show data; we illuminate it. By leveraging high-contrast typography scales and "breathing" white space, we ensure that every interaction feels premium and deliberate.

---

## 2. Colors: Tonal Depth & Neon Accents
The palette is built on a foundation of deep cosmic obsidian (`surface: #0b1326`) to allow our high-frequency neons to vibrate.

### The "No-Line" Rule
**Explicit Instruction:** Do not use 1px solid borders to define sections. Traditional dividers are prohibited. Boundaries must be defined solely through:
- **Background Shifts:** Placing a `surface-container-low` component against a `surface` background.
- **Tonal Transitions:** Using soft gradients from `surface-container` to `surface-container-high`.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of semi-transparent materials.
- **Foundation:** `surface` (#0b1326).
- **Secondary Sections:** `surface-container-low` (#131b2e).
- **Interactive Cards:** `surface-container-high` (#222a3d).
- **Floating Modals:** `surface-bright` (#31394d) with `backdrop-blur: 20px`.

### The "Glass & Gradient" Rule
To achieve a signature look, avoid flat fills for primary actions. Use a **Signature Texture**: A linear gradient (45°) from `primary_container` (#00ffb2) to `primary_fixed` (#47ffb8). For glass elements, use `on_surface` at 5% opacity with a heavy backdrop blur to create a "frosted" effect that lets the neon glows bleed through.

---

## 3. Typography: Editorial Authority
We pair the technical precision of **Space Grotesk** for headlines with the approachable readability of **Inter** for data and body text.

- **Display (Space Grotesk):** Large, airy, and slightly tracked out (-2%). Use `display-lg` (3.5rem) for hero stats to create a sense of "Data as Art."
- **Headlines (Space Grotesk):** Use `headline-md` (1.75rem) to introduce sections. The high x-height of Space Grotesk provides a futuristic, architectural feel.
- **Body & Labels (Inter):** Use `body-md` (0.875rem) for all functional descriptions. Inter’s neutrality balances the "loudness" of the display type.
- **The Hierarchy Strategy:** Create contrast by pairing a `display-sm` value with a `label-sm` value in close proximity. This extreme scale difference is a hallmark of high-end editorial design.

---

## 4. Elevation & Depth: Tonal Layering
We reject the "drop shadow" of the 2010s. Depth is achieved through light and opacity.

- **The Layering Principle:** Instead of shadows, stack your containers. A `surface-container-lowest` card sitting on a `surface-container-low` section creates a natural "sunken" feel without a single pixel of shadow.
- **Ambient Glows:** For floating elements, use a shadow with a 40px–60px blur at 6% opacity. The shadow color must be `surface_tint` (#00e29d) rather than black, creating an "inner light" effect.
- **The "Ghost Border" Fallback:** If a container needs more definition, use a `ghost-border`: `outline-variant` (#3a4a41) at 15% opacity. Never use 100% opacity for borders.
- **Glassmorphism:** All overlays must use `surface-variant` at 40% opacity with a `blur(12px)` effect. This ensures the UI feels like a single, integrated environment.

---

## 5. Components: The Primitive Set

### Buttons: The "Neon Pulse"
- **Primary:** Gradient fill (`primary_container` to `primary_fixed`). No border. `xl` (1.5rem) roundedness. Add a soft outer glow of the same color (8px blur, 20% opacity).
- **Secondary:** Transparent background with a `ghost-border`. Text color is `secondary` (#c9bfff).
- **Tertiary:** Ghost button, `label-md` typography, `on_surface_variant` color.

### Cards: The "Glass Vault"
- **Rules:** Forbid divider lines. Use `spacing-6` (2rem) to separate content blocks. 
- **Animation:** On hover, a card should lift (translateY: -4px) and the `outline-variant` should increase in opacity from 15% to 40%.

### Data Visualization: "Biological Shimmer"
- **Circular Progress:** Use `primary` for the track and `primary_container` for the progress. Add a shimmer animation (linear-gradient) that moves across the progress bar to indicate "living" data.
- **Loading States:** Use a skeleton shimmer transitioning from `surface-container` to `surface-container-highest`.

### Additional Component: The "Bento-Grid" Dashboard
Rather than a list, use asymmetrical "Bento" boxes of varying sizes (`xl` corner radius) to categorize nutrition data, giving the user a "bird's eye" view of their health.

---

## 6. Do's and Don'ts

### Do
- **Do** use intentional asymmetry. A wide card next to two small vertical cards creates visual interest.
- **Do** use `primary_fixed_dim` for text on top of dark backgrounds to ensure AAA accessibility while maintaining the neon vibe.
- **Do** use the `Spacing Scale` religiously. High-end design is defined by generous, consistent white space.

### Don't
- **Don't** use pure black (#000000). Always use our `surface` (#0b1326) to maintain depth.
- **Don't** use 1px solid dividers. Use a `spacing-8` gap or a subtle background shift instead.
- **Don't** over-saturate. Use neons (`primary`, `secondary`, `accent`) for data points and actions only. The rest of the UI should remain "Quiet" and dark.
- **Don't** use sharp corners. Everything must adhere to the `lg` (1rem) or `xl` (1.5rem) roundedness to feel organic and "human-centric."