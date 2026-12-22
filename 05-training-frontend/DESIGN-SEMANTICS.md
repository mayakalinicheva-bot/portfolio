# Portfolio Discovery · visual semantics

The canvas is white in light mode, neutral charcoal in dark mode. Neither theme tints the paper. Keep the same reading order, record IDs, links and control semantics in both languages and both themes.

| CSS role | Use | Do not use for |
|---|---|---|
| `--ui-canvas` | Page, catalogs, reading space, chart background | Encoding status |
| `--ui-surface` | Input fields, menu controls, hovered rows | A tile behind every section |
| `--ui-fg`, `--ui-muted` | Title/body; dates, counts and secondary labels | Unreadable captions or placeholder text |
| `--ui-line` | One hairline between records or groups | Boxes around headings, multiple nested dividers |
| `--ui-active`, `--ui-on-active` | Neutral contrast and supporting controls | Encoded research states |
| `--ui-brand`, `--ui-brand-hover`, `--ui-on-brand` | Primary actions, active navigation, keyboard focus, inline links and one selected orbital folio; deep blue on white, brighter blue on charcoal | Tile backgrounds, content tags, graph node/series classification |
| `--ui-focus` | Keyboard focus ring | Decoration |
| `--ui-feedback` | Explicit text for status, saving, errors | Status indicated solely by color |
| `--ui-axis`, `--ui-graph-edge` + data series | Legible chart text and edges. Graph node types and Sankey series retain meaningful color and text legends | Recoloring information to decorate the interface |
| `--ui-plate-a…f` | A short neutral ramp on the orbital section index only | Signals of importance, status or category |

Page/record headings, dates, status strings and controls remain text. Document/entity collections and interview directories are divided by space and rules. No illustrated thumbnails and no image requests from the orbit. Desktop quick links and a full-width category menu share the **same top header**; on a phone the same category menu exposes every section. Import/export, current record and storage status live in that menu.

The themed stylesheet inherits through CSS custom properties. The independent Boolean localStorage key `portfolio-discovery-is-dark` is read by a synchronous, local head script on workspace and quantitative reports before CSS. It does not change application state, translations, datasets or account-level settings.

## Orbit

Sixteen numbered links are sixteen actual routes, not virtual tab stops. The reverse side contains no mirrored artwork: every plate faces the reader. A periodic cubic interpolator passes through the measured position and width of all sixteen stations, with a constant card aspect ratio. Hold/drag leads with the pointer's elliptical angle; releasing decelerates and settles on the nearest segment. The permanent title/link, native controls and stage keyboard navigation remain readable when distant plates shrink. Reduced motion disables idle rotation and inertial settling. Touches off a card leave vertical page scrolling available.

Interaction glyphs use an original inline SVG family: 24-unit keyline, 1.65-unit round stroke, three optical sizes (16/20/24), inherited foreground and the same blue interaction role. Keep symbols for operations, disclosure, direction and protected access; lists of named records, totals, search hits and explanatory notes rely on type rather than repeated file/category badges. Glyphs are hidden from assistive technology; the control retains its own accessible name.
