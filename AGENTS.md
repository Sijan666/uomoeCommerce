# Project Rules for Codex

1. **Frontend-Only, DummyJSON Products & `localStorage` Persistence:**
   - This is a strictly frontend-only React application. Do NOT create any custom backend servers or database connections.
   - Fetch the product catalog, categories, and product details from the public **DummyJSON API** (`https://dummyjson.com/products`) and cache the normalized products in `localStorage`.
   - Persist all user-specific states (cart items, wishlist, user authentication, saved addresses, placed orders, coupon usage, cookie consent, newsletter dismissal) exclusively in browser `localStorage`.

2. **Mandatory Reuse of Existing Common Components:**
   - Always inspect and reuse the existing shared components instead of creating raw HTML tags (`<button>`, `<img>`, custom wrappers) or duplicate UI components:
     - `Button.jsx` — Use for all buttons, CTAs, form submits, and interactive action triggers.
     - `Container.jsx` — Use for all section and page layout wrappers to maintain exact container width and alignment.
     - `Image.jsx` — Use for rendering all product, banner, thumbnail, and avatar images.
     - `Loader.jsx` — Use for any loading, transition, or async simulation state.
     - `ProductCard.jsx` — Use this single universal product card across every product grid and listing, including Shop, Search, Related Products, and Wishlist. Product cards must have zero animations, image swaps, hover scale, or vertical translate.
     - `CookieConsent.jsx` & `NewsletterModal.jsx` — Wire their open/close/dismiss states to `localStorage` without altering their design.
   - Before using any of these components, read their props/implementation so they are passed the exact expected props.

3. **Preserve Existing UI 100%:**
   - Never change existing colors, typography, component visual structure, or desktop (`1280px+`) layout.
   - Only add functional React logic and mobile/tablet responsive breakpoints (`sm:`, `md:`, `lg:`).

4. **Do NOT Run Build or Lint:**
   - NEVER execute `npm run build`, `yarn build`, `pnpm build`, `next build`, or `npm run lint` / `eslint` after making changes. Write clean, syntax-error-free JSX directly and leave build/lint verification for the very end.

5. **Prettier Code Formatting & Clean Readability:**
   - Always format all generated or edited JSX/JS files using standard **Prettier** formatting (2-space indentation, double quotes, semicolons, trailing commas, proper multi-line wrapping for callbacks/JSX, and max 100-char line width). Never compress multiple statements or nested callbacks onto a single line.

6. **Responsive Support Down to 320px:**
   - Every current and future component must support viewport widths down to **320px** with **zero horizontal overflow**. Add and verify narrow-screen responsive styles so content, controls, images, drawers, and overlays remain within the viewport without awkward wrapping or clipping.

7. **Zero Hover Scale or Vertical Translate Anywhere:**
   - Strictly forbid `hover:scale-*`, `group-hover:scale-*`, `hover:translate-y-*`, `hover:-translate-y-*`, and CSS `scale` or `translateY` transforms on any button, image, card, or link across the entire site. Use flat color, opacity, or underline transitions instead.
   - Product cards must not swap or transform images or use hover overlay bars. A stationary action-icon overlay may fade in, and flat border/text color changes are allowed; never use scale or `translateY` transforms.

8. **Editorial Motion:**
   - `framer-motion` is installed for refined editorial animations, including `AnimatePresence`, `layoutId`, smooth opacity and horizontal transitions, and clip or mask reveals. All animation must continue to follow Rule #7.
