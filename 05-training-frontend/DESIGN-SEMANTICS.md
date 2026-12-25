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

Sixteen numbered cards lead to sixteen actual routes, with permanent keyboard-accessible links. A single canvas paints the independent 3D orbit from back to front. The hit test uses the same current curved paths in the reverse order, not rectangular DOM boxes. Dynamic edges bend and spring back with velocity; cached, unwarped letters stay on top of each card. “The / Discovery” sits in the middle of the ring. The card order is fixed, not shuffled by colour or after each gesture.

Drag or use W/S, A/D, Q/E to change the view on three axes; Shift-drag or a two-finger twist rolls it. The wheel continues its own rotation throughout an active drag. Reset restores orientation without resetting the orbit clock. Horizontal trackpad input turns the orbit; vertical trackpad input outside a locked horizontal gesture scrolls the page. Reduced motion stops idle rotation, elastic motion and inertia. The numbered current link and manual controls remain available when a distant label is small.

Use the same six primitives in both themes: blue `#0088FF`, green `#34C759`, violet `#CB30E0`, red `#FF383C`, amber `#FF8D28`, slate `#8E8E93`. On the wheel: blue for primary destinations, violet for research, green for the product model, amber for the research plan, red for the report, slate for work and operations. These are navigation categories, not evidence statuses. Graph evidence and Sankey series use explicit legends. At rest fills are opaque: do not wash them out over the page background.

White ink on these exact six fills is an explicit design choice, **not an AA claim**: none of the six achieves 4.5:1 for normal-sized white text. Provide the section name in neutral high-contrast type on the current link and directory, and duplicate graph IDs and categories in the selected record/legend. Do not silently replace the chosen fills, add outlines to text, or communicate a state by hue alone.

## Native reading surfaces

Use the main content grid in both languages and both themes. The hypothesis graph, key, controls and selected record participate in normal page flow. Ordinary wheel scrolling scrolls the document; explicit zoom controls operate on the graph. Explicitly detached comparison sheets remain optional. Document outlines and proposals do not introduce a second vertical scroller. The standalone survey report uses the same reading axis across its title, lead, indicators and sections. Narrow tables and Sankey diagrams may still need local horizontal scrolling; their data geometry is not decoration.


Interaction glyphs use an original inline SVG family: 24-unit keyline, 1.65-unit round stroke, three optical sizes (16/20/24), inherited foreground and the same blue interaction role. Keep symbols for operations, disclosure, direction and protected access; lists of named records, totals, search hits and explanatory notes rely on type rather than repeated file/category badges. Glyphs are hidden from assistive technology; the control retains its own accessible name.

## Reading and interaction rules

- **Meaning:** blue indicates a primary destination or action; evidence color is reserved for research data. The graph preserves the category color of every node during selection. Connected edges and a focus ring show which record is selected.
- **Structure:** menu labels share a baseline, related links share a start edge, and their counts stay beside them. A shared gutter, one divider, and a measured gap distinguish levels. Long indices expand to the available width before scrolling.
- **Use:** every navigable section has a real link. Opening a group and following its parent are distinct actions. Keyboard focus, current route and pointer hover have distinct cues; opening one header panel closes the other. Compact interfaces never rely on hover.
