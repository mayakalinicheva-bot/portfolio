# Portfolio Discovery · visual semantics

The canvas is white in light mode, neutral charcoal in dark mode. Neither theme tints the paper. Keep the same reading order, record IDs, links and control semantics in both languages and both themes.

| CSS role | Use | Do not use for |
|---|---|---|
| `--ui-canvas` | Page, catalogs, reading space, chart background | Encoding status |
| `--ui-surface` | Input fields, menu controls, hovered rows | A tile behind every section |
| `--ui-fg`, `--ui-muted` | Title/body; dates, counts and secondary labels | Unreadable captions or placeholder text |
| `--ui-line` | One hairline between records or groups | Boxes around headings, multiple nested dividers |
| `--ui-active`, `--ui-on-active` | Neutral contrast and supporting controls | Encoded research states |
| `--ui-brand`, `--ui-brand-solid`, `--ui-on-brand` | Blue links, focus and primary actions. Links lift on charcoal; the solid surface retains white ink in both themes. | Applying the button treatment to content |
| `--ui-focus` | Keyboard focus ring | Decoration |
| `--ui-feedback` | Explicit text for status, saving, errors | Status indicated solely by color |
| `--ui-axis`, `--ui-graph-edge` + data series | Legible chart text and edges. Graph node types and Sankey series retain meaningful color and text legends | Recoloring information to decorate the interface |
| `--palette-blue/green/amber/red/slate/violet/white` | A single shared set of theme primitives for the section index, evidence graph and research flows. A local adapter supplies the meaning in each view. | Assuming a named category in a Sankey is a research status just because they share a hue |

Page/record headings, dates, status strings and controls remain text. Document/entity collections and interview directories are divided by space and rules. No illustrated thumbnails and no image requests from the orbit. Desktop quick links and a full-width category menu share the **same top header**; on a phone the same category menu exposes every section. The directory has four groups: workspace, research, product model and project management. Each destination occurs once. The active destination stays marked; back/import/export and storage status have their own utility row. Compact subsidiary menus return to the exact opener.

The themed stylesheet inherits through CSS custom properties. The independent Boolean localStorage key `portfolio-discovery-is-dark` is read by a synchronous, local head script on workspace and quantitative reports before CSS. It does not change application state, translations, datasets or account-level settings.

## Orbit

Sixteen numbered links are sixteen actual routes, not virtual tab stops. The reverse side contains no mirrored artwork: every plate faces the reader. A periodic cubic interpolator passes through the measured position and width of all sixteen stations, with a constant card aspect ratio. An independent arcball orientation lets a card enter and leave the foreground on all three axes without stopping the wheel’s own rotation. Inertia slows after release. Card edges bow behind their screen-space motion while a compensating transform keeps the type upright. Reset restores the camera attitude, not the current phase. The wordmark sits in reserved space above the artwork. At extreme orientations, the camera opens only the short projected direction and nearby plates share spacing, without modifying the quaternion or local phase. Horizontal trackpad gesture intent is locked per burst; a vertical gesture remains page scroll. The permanent title/link, native controls and stage keyboard navigation remain readable when distant plates shrink. Reduced motion disables idle rotation, inertia and elastic distortion. The five primary routes stay blue. Secondary research material uses violet, secondary product-model material green, and ordinary project work slate. Labels and numbers are always white. Each link keeps its title and a text family label. These index colors never convey research outcomes; the current destination is identified by its numbered link, not an underline. Touches off a card leave vertical page scrolling available.

Interaction glyphs use an original inline SVG family: 24-unit keyline, 1.65-unit round stroke, three optical sizes (16/20/24), inherited foreground and the same blue interaction role. Keep symbols for operations, disclosure, direction and protected access; lists of named records, totals, search hits and explanatory notes rely on type rather than repeated file/category badges. Glyphs are hidden from assistive technology; the control retains its own accessible name.

## Reading and interaction rules

- **Meaning:** blue indicates a primary destination or action; evidence color is reserved for research data. The graph preserves the category color of every node during selection. Connected edges and a focus ring show which record is selected.
- **Structure:** menu labels share a baseline, related links share a start edge, and their counts stay beside them. A shared gutter, one divider, and a measured gap distinguish levels. Long indices expand to the available width before scrolling.
- **Use:** every navigable section has a real link. Opening a group and following its parent are distinct actions. Keyboard focus, current route and pointer hover have distinct cues; opening one header panel closes the other. Compact interfaces never rely on hover.
