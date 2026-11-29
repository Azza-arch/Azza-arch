# DENAI Learning Hub Design System

This system documents the existing Learning Hub visual language and the shared
rules introduced for its responsive controls. It does not define the separate
AddMath application or Phaser game as the same surface.

## Visual direction

Clean mathematical learning: warm paper, slate text, restrained amber actions,
and cool blue or green accents when they communicate a learning state. Keep
the reading surface quiet and reserve the playful display face for brand and
short headings. Game artwork and its pixel interface remain independent.

## Tokens

Tokens live in `hub.css` under `:root`.

| Role | Token | Current value / use |
|---|---|---|
| Primary action | `--primary`, `--primary-ink` | Amber `--gold` with dark text |
| Secondary accent | `--sky`, `--sky-ink` | Information and learning links |
| Learning success | `--success`, `--success-bg`, `--success-line` | Aliases of existing `--ok` tokens |
| Warning | `--warning`, `--warning-bg`, `--warning-line` | Amber status and retry feedback |
| Error | `--error`, `--error-bg`, `--error-line` | Incorrect answer and error state |
| Information | `--information`, `--information-bg` | Informational notices |
| Surface | `--page`, `--paper`, `--card` | App, reading, and component surfaces |
| Text | `--ink`, `--ink-soft`, `--ink-faint` | Primary and supporting text |
| Spacing | `--s1` … `--s8`, `--gutter` | 4pt rhythm, responsive page gutter |
| Shape | `--r-sm`, `--r-md`, `--r-lg`, `--r-pill` | Small controls through status pills |
| Elevation | `--shadow-1`, `--shadow-2`, `--shadow-wood` | Quiet surfaces and intentional play accents |
| Type | `--font-display`, `--font-body`, `--fs-*` | Lilita One headings; Nunito interface/body |
| Layout | `--w-page`, `--w-read`, `--nav-h`, `--tab-h` | Hub and reading measure; navigation clearance |

The display face is for brand and short headings. Nunito is used for interface
copy and explanations. KaTeX retains its own mathematical glyph design; display
equations scroll inside their own container rather than widening the page.

## Component rules

- Navigation: `.navlinks` is the desktop pattern; `.tabbar` is the mobile
  pattern and includes the device safe-area inset. Keep `aria-current` as the
  active state and preserve visible `:focus-visible` outlines.
- Content section navigation: `.jump` stays horizontally scrollable because
  its links navigate to sections in one long lesson. The scrollbar is visible
  and links snap to a readable start position on narrow screens.
- Exercise mode navigation: `.seg-mode` wraps and distributes its choices on
  narrow screens; it is distinct from the in-note `.jump` navigation.
- Buttons: `.btn-primary` is the main action, `.btn-secondary` is the outlined
  action, `.btn-quiet` is a low-emphasis link, and `.btn-ok` submits/checks.
  Disabled controls use `[disabled]` or `[aria-disabled="true"]`.
- Learning: `.path-node`, `.mastery`, `.formula`, `.example`, `.qcard`,
  `.option`, and `.feedback` retain their existing learning-specific meanings.
  Do not use game completion as academic mastery.

## Responsive rules

- Breakpoints remain 600px, 760px, 900px, and 960px where already used; CSS
  custom properties cannot replace media-query breakpoints.
- Phone layouts keep the fixed tab bar and reserve scroll clearance through the
  app shell and document scroll padding. Interactive controls must remain
  reachable above the fixed bar.
- Do not shrink body or formula text to fit. Wrap prose and let long displayed
  mathematics scroll within its local container.
- Keep reading content within `--w-read`; use responsive gutters rather than
  widening lesson text on desktop.

## Separate surfaces

`app/addmath/styles/addmath.css` uses Plus Jakarta Sans and Space Grotesk with
its own palette and navigation. The landing page and Phaser game use
`denai/denai.css` and game-specific CSS/assets. They are not consolidated here:
the audit evidence supports a shared Hub foundation, not a cross-product visual
rewrite.
