# dotExpenses — Design System

## Direction

dotExpenses is a calm, high-contrast personal finance workspace. The interface
takes its cues from modern workspace tools: a quiet neutral canvas, a white
navigation rail, oversized headings, soft rounded cards and one strong accent
colour. Content is specific to personal finance — accounts, budgets, transactions
and recurring bills — rather than copied from any reference product.

The result should feel spacious and trustworthy, not dense or decorative.

## Foundations

### Colour

Light mode is the primary expression. Dark mode keeps the same hierarchy with
lifted surfaces and a slightly brighter accent.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `oklch(0.968 0.002 260)` | `oklch(0.16 0.004 260)` | App canvas |
| `card` | `oklch(1 0 0)` | `oklch(0.205 0.005 260)` | Sidebar, cards, popovers |
| `foreground` | `oklch(0.205 0.006 260)` | `oklch(0.975 0 0)` | Primary text |
| `muted-foreground` | `oklch(0.55 0.01 260)` | `oklch(0.72 0.006 260)` | Secondary text |
| `muted` / `accent` | `oklch(0.955 0.002 260)` | `oklch(0.27 0.005 260)` | Hover and active surfaces |
| `border` | `oklch(0.915 0.004 260)` | `oklch(1 0 0 / 10%)` | Hairlines, card outlines |
| `primary` | `oklch(0.66 0.205 38)` | `oklch(0.71 0.19 38)` | Primary actions, accents |
| `income` | `oklch(0.58 0.15 155)` | `oklch(0.69 0.16 155)` | Income / positive |
| `expense` | `oklch(0.66 0.205 38)` | `oklch(0.71 0.19 38)` | Expenses / brand accent |
| `destructive` | `oklch(0.58 0.22 27)` | `oklch(0.7 0.19 22)` | Destructive actions only |

The accent is a warm orange. It is used for primary buttons, selected states,
progress indicators, expense bars and key data points. It is not used as a page
background or for large blocks of text.

Charts use a restrained palette: near-black, orange, green, then muted greys and
blues. Data is the only place where the palette becomes colourful.

### Type

- Family: Geist Sans for UI, Geist Mono for tabular and technical values.
  The reference dashboard is set in Geist Sans; its tabular figures use Geist
  Mono. The Arbokui source also ships Geist Serif for editorial headlines, but
  the dashboard screenshots do not use it. dotExpenses already loads Geist Sans
  and Geist Mono, so the typography matches without adding a font.
- Page title: 36–48 px, semibold, tight tracking (`-0.04em`).
- Section title: 18–20 px, semibold.
- Card title: 14–15 px, medium.
- Body: 14–16 px, regular.
- Meta / labels: 11–12 px, medium, often uppercase with 0.12–0.16em tracking.
- Numbers use tabular figures wherever they stack.

### Radius, spacing and depth

- Cards: 20–22 px radius.
- Sidebar active items: 14–16 px radius.
- Buttons and inputs: pill or 10–12 px radius.
- Pills / badges: fully rounded.
- Page padding: 20 px mobile, 32–40 px desktop.
- Card padding: 20–24 px; card gaps: 16–20 px.
- Depth is almost flat: a 1 px hairline outline and a very soft shadow
  (`0 1px 2px rgba(16, 24, 40, 0.04)`). Avoid strong drop shadows.

## App shell

```
┌─────────────────────┬────────────────────────────────────────────┐
│ Brand               │  breadcrumb pill              actions     │
│                     │                                            │
│ WORKSPACE           │  Page title / greeting                    │
│  • Dashboard        │  Supporting sentence                      │
│  • Transactions     │                                            │
│  • Planned          │  ┌──────────────────┐  ┌───────────────┐   │
│  • Recurring        │  │                  │  │               │   │
│                     │  │   Primary card   │  │  Side card    │   │
│ MONEY               │  │                  │  │               │   │
│  • Budgets          │  └──────────────────┘  └───────────────┘   │
│  • Accounts         │                                            │
│                     │  Section title                 View all    │
│                     │  ┌────────────┐ ┌────────────┐ ┌─────────┐ │
│                     │  │ card       │ │ card       │ │ card    │ │
│ Settings            │  └────────────┘ └────────────┘ └─────────┘ │
│ Monthly plan        │                                            │
└─────────────────────┴────────────────────────────────────────────┘
```

### Sidebar

- Width: 280 px expanded, 80 px collapsed. White surface, hairline right border.
- Brand block: circular black mark, product wordmark, a quiet workspace subtitle
  and a collapse control on the right.
- Navigation is grouped, not one long list:
  - **Workspace** — Dashboard, Transactions, Planned, Recurring.
  - **Money** — Budgets, Accounts.
- Group labels are small, uppercase and muted.
- Items use 20 px icons, 15 px labels and a 44 px hit area. The active item is a
  soft grey rounded pill with strong text; inactive items are muted and darken on
  hover.
- Badges are small, rounded and muted; they are optional and only shown when a
  count is meaningful.
- The footer is deliberately quiet:
  - Settings entry.
  - “Monthly plan” card: label, percentage, orange progress bar and a line such
    as “€420 of €800 spent”. When no budget exists, show “Set a monthly budget”
    and link to Budgets.
- The sidebar never contains search, add, theme or account controls. Those live
  in the top bar so the rail stays navigational.

### Top bar

- Sticky, transparent over the canvas with a light blur.
- Left: a breadcrumb pill — `Workspace / Current page`.
- Right: search, primary **Add** pill, theme toggle and the account menu.
- On mobile the breadcrumb stays, the menu button replaces the brand block and
  the actions collapse to icons.

### Page header

Every page begins with the same block:

- Optional small eyebrow (month, workspace area).
- Large title. The dashboard uses a greeting (`Hello, Ana`) plus a sentence
  about the month; other pages use the page name and a one-line description.
- Optional actions on the right: month navigation, new transaction, new rule.
- Page-specific toolbars (filters, layout editing) sit below this header, never
  above it.

### Content grid

- Maximum content width: 1400–1500 px, centred.
- Desktop dashboard: 12-column flexible grid. The default arrangement is a large
  primary card (8 columns) beside a tall insight card (4 columns), then a second
  row of wide and narrow cards, then transaction/account lists.
- Other pages: 2–3 column card grids or a single wide table card.
- Section headings are 18–20 px, left aligned, with a small “View all” pill on
  the right where a full page exists.

## Components

### Cards

- White surface, 20–22 px radius, hairline border, soft shadow.
- Card headers are a compact row: a circular icon tile, a 14–15 px title and
  optional controls. No heavy divider under the header.
- Card body uses 20–24 px padding and 16–20 px internal gaps.
- Large numbers are 32–48 px semibold. Supporting text is 13–14 px muted.

### Buttons

- Default: orange pill, white text, 36–40 px tall.
- Outline: white pill with hairline border.
- Ghost: transparent, rounded, used for icon actions.
- Icon buttons are circular and 32–40 px.
- Link buttons use the accent colour and no background.

### Badges and progress

- Badges are fully rounded, 11–12 px, muted backgrounds. Status badges may use
  a faint orange or green tint with matching text.
- Progress tracks are 6–8 px, light grey; the fill is orange. Over-budget states
  switch the fill to red.

### Forms

- Inputs are 40–44 px tall, 10–12 px radius, white on the canvas, with a subtle
  border and an orange focus ring.
- Labels are 13 px medium; helper text is 12 px muted.
- Dialogs keep the card language: 24 px radius, generous padding.

## Dashboard content mapping

The dashboard uses the language of the reference layout but the data of
dotExpenses:

- **Primary card** — “Net this month” with the next scheduled bill, a large net
  figure, a month-over-month comparison and a compact cash-flow chart. The
  footer breaks the month into income, expenses and net.
- **Insight card** — savings rate as a large percentage, a short trend sparkline,
  account and upcoming counts and the next deadline.
- **Budgets** — a section of compact budget cards with category icon, spent vs
  allowance, orange progress and an over-budget state.
- **Recent activity / Upcoming** — quiet list cards in the second row.
- **Accounts** — a wide summary card with each account balance and a total.

The reference’s projects, people, storage and revenue metrics are not reused;
the same visual slots are filled with finance content.

## Motion

- Page transitions use **Framer Motion**. Only the content area animates: a
  200 ms opacity fade with a small 8–10 px upward drift, easing out. The shell,
  sidebar and top bar stay fixed.
- The sidebar active item uses a shared-layout spring animation, so the grey
  pill glides between items. It falls back to an instant switch when reduced
  motion is requested.
- Route changes intentionally fade the incoming page in without waiting for the
  previous page to exit. This keeps navigation snappy and avoids holding old
  route data during a transition.
- Hover and press states stay on CSS transitions (`background`, `border`,
  `translate`) rather than animating whole cards or lists. This keeps the
  interaction cost low and avoids layout work on every pointer move.
- The desktop app mirrors the same page fade and shared-layout sidebar pill.
- Respect `prefers-reduced-motion`; the splash animation already disables
  itself, and motion components switch to instant state changes.

## Accessibility

- Body text meets AA contrast on card and canvas surfaces.
- Active navigation is indicated by both background and text weight, not colour
  alone.
- All icon-only controls have an accessible name.
- Focus rings use the accent colour and remain visible on white and grey.
- The sidebar and top bar collapse into a sheet on mobile without hiding the
  primary Add action.

## Implementation notes

- Tokens live in `app/app.css`; shared primitives live in `app/components/ui`.
- The shell is `app/routes/app-shell.tsx`; page headers use
  `app/components/features/page-header.tsx`.
- The desktop app imports the same `app.css` and shadcn primitives, so it inherits
  the palette, radii and typography. Its custom title bar remains separate from
  the web top bar.
- The dashboard is already user-customisable; the new default layout should be
  used for new dashboards and for “Reset layout”, without discarding an existing
  saved arrangement.
