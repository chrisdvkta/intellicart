# IntelliCart design system

A small shop of considered everyday objects, with recommendations as its
differentiator. The product photography carries the page; the interface stays
quiet around it.

## Tokens (defined in `app/globals.css`)

| Token | Hex | Use |
| --- | --- | --- |
| `ultramarine` | `#2b3bff` | Brand. Hero ground, primary buttons, active nav, links, focus ring. |
| `ultramarine-deep` | `#1c27c9` | Hover/pressed state of ultramarine. |
| `chalk` | `#f6f7f9` | Page background. |
| `paper` | `#ffffff` | Raised surfaces (forms, summaries, panels). |
| `graphite` | `#23252d` | Text, footer ground, secondary dark buttons. |
| `slate` | `#5b5f6b` | Secondary text. |
| `mist` | `#dde1ea` | Borders and dividers. |
| `haze` | `#eceef3` | Image wells behind product photos, subtle hover fills. |
| `lilac` | `#c9c2ff` | Accent on ultramarine (selection, highlights on blue). |
| `danger` / `success` / `warning` | | Status only, never decoration. |

Radii carry hierarchy: `rounded-full` for controls, `rounded-card` (18px) for
product tiles and rows, `rounded-panel` (28px) for big surfaces (hero, summaries,
empty states). Don't use one radius for everything.

Shadows are rare. Separate surfaces with `border-mist`, not grey drop shadows.

## Type

One family, **Archivo** (variable, with a width axis). The width axis is the voice:

- `.type-display`: width 125, weight 800, tight tracking. Page titles and the hero.
- `.type-heading`: width 112, weight 700. Section and card headings.
- Body: normal width, 400 to 600.
- `.type-compact`: width 88. Dense metadata such as stock counts and order numbers.
- `.tabular`: every price and quantity.

Use sentence case everywhere. **Don't** put all-caps eyebrow labels above headings,
accent one word of a headline in another color or italic, join metadata with
middle dots ("A · B · C"), or append "→" to buttons.

## Components

- `components/ui/button.tsx`: `Button`, `LinkButton`, `buttonClasses(variant, size)`.
  Variants: `primary`, `secondary`, `ghost`, `inverse` (on ultramarine), `danger`.
- `components/ui/field.tsx`: `Field` (label, control, and hint), `Input`, `Textarea`, `Select`, `Checkbox`.
- `components/ui/notice.tsx`: `Notice` for inline page state (info, warning, error, success).
- `components/ui/empty-state.tsx`: `EmptyState` for empty screens. Always offer the next action.
- `components/ui/page-intro.tsx`: `PageShell` (page width and padding) and `PageIntro` (display title).
- `components/ui/product-image.tsx`: `ProductImage`. Use it for every product photo; it requests
  correctly sized Unsplash renditions.
- `components/ui/toast-provider.tsx`: `useToast().push(message, "success" | "error")`.
- `components/reactbits/*`: vendored ReactBits components (CircularGallery, SplitText, ClickSpark,
  CountUp, PillNav, TiltedCard). Edit them freely; mark local changes with an `IntelliCart:` comment.

## Motion

Spend motion in one place per page. The home page's moment is the hero gallery;
elsewhere, motion only answers what the user did (a spark on add to cart, a total
counting to its new value). Don't add fade-up on scroll to every section or hover
lifts to every card. Every ReactBits component used here respects
`prefers-reduced-motion`.

## Copy

Write from the shopper's side, in plain verbs. A button says what happens
("Add to cart", "Place order"), and the toast confirms it in the same words
("Added to cart"). Errors say what went wrong and how to fix it, without apologising.

## Data and actions

- Pages are server components that call `services/*` with `getSessionToken()`.
- Mutations go through `app/actions/*`, which always **return** an `ActionResult`
  (`{ ok, success, error, needsAuth }`) and never throw: Next.js strips thrown
  error messages in production builds.
- When `needsAuth` is set, send the user to `/auth/login?redirectTo=<current path>`.
