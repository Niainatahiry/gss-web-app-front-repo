---
version: alpha
name: Gamessources (GSS)
description: >-
  Dark teal and signal-yellow storefront design system with a scoped light
  admin theme, one shape language, and one type system.
omitted:
  - section: spacing
    reason: >-
      Layout spacing uses Tailwind's default scale through the route-level
      SPACING presets; the theme defines no named spacing tokens.
colors:
  primary: "#041A20"
  primary-100: "#D7E4E8"
  primary-200: "#A6BFC8"
  primary-300: "#7B9BA7"
  primary-400: "#507986"
  primary-500: "#295765"
  primary-600: "#163640"
  primary-700: "#041A20"
  surface-deep: "{colors.primary-700}"
  surface: "{colors.primary-600}"
  surface-raised: "{colors.primary-500}"
  canvas: "{colors.tertiary-550}"
  menu-surface: "{colors.surface}"
  menu-raised: "{colors.surface-raised}"
  secondary: "#D9D80F"
  secondary-100: "#F9F813"
  secondary-200: "#D9D80F"
  secondary-300: "#B0B00A"
  secondary-400: "#8A8906"
  secondary-500: "#656403"
  secondary-600: "#424201"
  secondary-700: "#222200"
  tertiary: "#0FD9D8"
  tertiary-100: "#82FFFE"
  tertiary-200: "#0FD9D8"
  tertiary-300: "#0AAEAE"
  tertiary-400: "#058685"
  tertiary-500: "#035F5E"
  tertiary-550: "#124956"
  tertiary-600: "#013B3B"
  tertiary-700: "#001A1A"
typography:
  heading:
    fontFamily: Bebas Neue
  display:
    fontFamily: BDO Grotesk
  body:
    fontFamily: Urbanist
  mono:
    fontFamily: Space Mono
rounded:
  control: 10px
  card: 14px
  field: 8px
components:
  button-primary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-700}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    height: 44px
  button-primary-hover:
    backgroundColor: "{colors.secondary-100}"
  button-tonal:
    backgroundColor: "{colors.surface}"
    textColor: "#FFFFFF"
    rounded: "{rounded.control}"
    height: 44px
  button-tonal-hover:
    backgroundColor: "{colors.surface-raised}"
  field-surface:
    backgroundColor: "{colors.tertiary-400}"
    textColor: "#FFFFFF"
    rounded: "{rounded.control}"
    height: 44px
  field-surface-hover:
    backgroundColor: "{colors.tertiary-300}"
  button-outline:
    textColor: "#FFFFFF"
    rounded: "{rounded.control}"
    height: 44px
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
  menu-panel:
    backgroundColor: "{colors.menu-surface}"
    textColor: "#FFFFFF"
  search-field:
    backgroundColor: "{colors.tertiary-400}"
    textColor: "#FFFFFF"
    rounded: "{rounded.field}"
    height: 48px
---

## Overview

Gamessources (GSS) is a game-key storefront. Customers browse promotions, search
the catalog, open product and family pages, and check out from a cart. A separate
admin back-office manages supplier products, catalog entries, orders, offer
issues, and platform data.

The storefront runs on a dark teal canvas with a single yellow action accent and
calmer teal surfaces; red is reserved for destructive actions. The admin runs as
a light slate scope with a blue action accent. Both surfaces share the same shape
language and type system — only color and elevation change between them.

## Colors

The palette is role-based, not decorative: one deep-petrol family supplies the
dark surfaces, one yellow family drives action, and one bright teal family
supplies canvas and accent.

- **Primary:** the deep petrol family, a bluer and darker shade of the page
  teal. Its dark end fills every dark surface (deep bands, header/footer, cards,
  menus) and provides the text set on the yellow CTA and the cream search field;
  its light end carries hairlines.
- **Secondary:** signal yellow, the only action accent on the storefront. The base
  and the second step are the same value; hover moves one step lighter and text
  sits on the darkest step.
- **Tertiary:** the teal family. The middle steps carry raised control materials
  and their hover state, the darkest steps carry borders and shadows, and the
  page canvas uses the muted middle-dark step.
- **Admin neutrals and accents:** the admin scope owns a separate slate-and-blue
  palette, named with an `admin-` prefix so it can never collide with the brand
  colors. See Themes for its values.

### Surface hierarchy

Surfaces are opaque named steps, not opacity blends: the page canvas
(`tertiary-550`), the deep bands (`surface-deep`, `primary-700`), the panels and
cards (`surface`, `primary-600`), and their raised state (`surface-raised`,
`primary-500`). All four belong to the same hue family, so alpha-blending
`primary` over the canvas erases the step; components reference the named token
instead.

## Themes

The default theme is the dark storefront. The admin is a second, light scope
applied through the `.admin-theme` class; it is not a user-facing mode toggle.
Storefront tokens must not be used inside the admin scope and admin tokens must
not be used outside it. Portaled surfaces leave the scope, so the class has to be
re-applied where the portal mounts.

| Admin token | Value | Role |
| --- | --- | --- |
| `admin-background` | `#F8FAFC` | Page canvas |
| `admin-card` | `#FFFFFF` | Cards, inputs, panels |
| `admin-foreground` | `#0F172A` | Primary text |
| `admin-muted` | `#F1F5F9` | Secondary fills |
| `admin-muted-foreground` | `#64748B` | Metadata text |
| `admin-border` | `#E2E8F0` | Hairlines and field borders |
| `admin-primary` | `#2563EB` | Admin action accent |
| `admin-primary-foreground` | `#FFFFFF` | Text on the admin accent |
| `admin-danger` | `#DC2626` | Destructive action |
| `admin-warning` | `#D97706` | Warning state |
| `admin-success` | `#059669` | Success state |
| `admin-ring` | `#3B82F6` | Focus ring |

The admin scope also declares a light color scheme so native controls match.

## Typography

Four families, one role each. Body text is the default; the others are deliberate
signals rather than variations in weight.

- **Body:** Urbanist is the app-wide default, loaded as a variable font so weight
  spans the full range without extra files.
- **Display:** BDO Grotesk carries interface labels, navigation headings, avatars,
  and promotional headlines — anything that should read as product furniture.
- **Heading:** Bebas Neue is reserved for compact page titles and hero-scale
  statements; it is not a body or label face.
- **Mono:** Space Mono is reserved for technical admin identifiers (IDs,
  references, serial keys) and the debug overlay. Storefront micro-labels use
  BDO Grotesk instead.

Weights are applied through the named weight tokens rather than raw numbers, so a
single change rebalances the whole interface.

## Layout

Pages compose inside the shared user or admin layout; page roots do not manage
their own header or footer clearance. Route-level spacing presets clear the fixed
header and set a footer gap that scales with the breakpoint.

Use the preset that matches the route: the full footer gap for product pages, the
compact preset for listing and search pages, header clearance only for redirects
and the cart, and no preset for the home hero, which sits under the transparent
header. Adding ad-hoc top or bottom padding to a page root breaks that contract.

## Elevation & Depth

Depth is tonal, not painted. A raised surface is a lighter material plus a hairline
ring, a one-pixel inner top highlight, and a soft downward shadow. On the dark
canvas a bare shadow reads as a smudge — the inner highlight is what makes the
surface look raised, so the two always ship together.

Four elevation steps move from resting cards to overlays; interactive cards may
step up on hover. The primary call to action is the exception: it uses an extruded
slab — a copy of the control offset down and to the right behind the face — rather
than a shadow, and the extrusion collapses on press so the control sits flat.
Collapse strips invert the idea and cast upward, so the bar reads as lifting the
copy above it rather than sitting behind it.

## Shapes

Three semantic radii, opt-in: `control` for buttons and inputs, `card` for cards
and panels, and `field` for the search field and its submit button. They extend
Tailwind's default scale rather than replacing it, so the semantic name is used
whenever a surface belongs to one of those roles.

Pills are limited to badges, avatars, dots, and circular gallery controls. The
admin scope reuses the same shape tokens, which keeps the two themes materially
consistent even though their palettes differ.

## Components

Buttons carry the action hierarchy. The yellow primary button is the only
high-emphasis action on a view; tonal is the dark filled secondary action;
outline is the standard secondary action (hairline border, faint white
fill); ghost is a low-emphasis action; danger is reserved for destructive
operations.
Sizes change height, padding, and slab depth together — never one without the
others.

The teal surface material belongs to the in-page search field, which draws from
the shared recipe. Selects use the bordered outline trigger by default — the
same treatment as the edition picker on the product page — so they stay quieter
than the yellow CTA. The material is a field one, not an action one — a filled
teal button would compete with the yellow primary. The header mega-menus use the deep-petrol panel surface, and so do the side
drawers, the select popover, and the mobile navigation panel, so every floating
surface shares one material. The promo card inside keeps the bright tertiary
accent so the panel never carries two accents. The admin uses its own button,
field, and card primitives, but keeps the shared control and card radii.

## Do's and Don'ts

- Do use the yellow primary button for the single most important action per view.
- Do use the bordered, faintly filled outline variant for secondary actions, so
  the yellow CTA stays the only strong filled action on the view.
- Do build every dark surface from the named steps — `canvas`, `surface-deep`,
  `surface`, `surface-raised` — so a screen reads as one tonal stack.
- Do keep header navigation items on the shared ghost recipe (white label,
  faint white wash on hover) so the two nav rows cannot drift apart.
- Do keep the in-page search field on the shared teal surface recipe, and use
  the bordered outline trigger as the default select treatment.
- Do animate transform and opacity on the compositor, and honor reduced-motion for
  every non-essential animation.
- Do apply the admin theme class on every admin root, including portaled dialogs.
- Don't put a bare shadow on a dark surface — pair it with the inner top highlight.
- Don't use the surface material for buttons — a filled teal control competes with
  the yellow primary for attention.
- Don't replace the surface wash with a background utility; it must stay a
  background image so the merge layer cannot override it.
- Don't add a dark variant of the surface material; its sizes differ by height and
  padding, never by material.
- Don't tint a navigation label with the yellow accent; navigation is a ghost
  surface, and the accent stays on the action in the same bar.
- Don't create a surface by lowering `primary` alpha over the teal canvas; the
  hue no longer separates it, so the step disappears and only the ring is left.
- Don't use admin tokens outside the admin scope.
- Don't state a result count while it is unknown; the toolbar mirrors the page
  summary's loading and error labels.
- Don't offer a purchase action while the price is unavailable; the controls
  share the price's availability.
- Do give cart removals a short undo window instead of confirming every removal.
- Don't tint essential text on the teal surface; it stays full white (the
  material caps at ≈4.4:1 with pure white).
- Don't tune a band's padding locally: the padding above a divider equals the
  panel's inset below it.
