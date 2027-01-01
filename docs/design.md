# Design of pages and cards

How the Home Assistant extensions look and work, so that somebody who opens
two of them sees that they belong together. It covers the **pages in the
sidebar** and the **cards on dashboards**. The icons have rules of their own:
[icons.md](icons.md).

Where a rule is missing, look how the other extensions solve it and ask the
owner. Do not invent a new look in one repo.

## In short

- Surfaces and text come from the theme of Home Assistant, light and dark.
- What can be operated on a page is the blue of the icons.
- A colour says something, and never says it alone: there is a symbol or a
  word with it.
- Every page has the same frame, the same first look and the same last tab.

## Page in the sidebar

**Head.** The colour icon (34 px), the name, the tabs, and at the right at most
one main button. On a narrow screen: the menu button of Home Assistant
(`ha-menu-button`), the icon and the name.

**Tabs.**

- One rounded group; each tab has a symbol and a word, the active one is
  filled.
- Five at most. *Today* (`Heute`) is called the same everywhere. *Setup*
  (`Einrichten`) with `mdi:cog` is always the last one.
- On a narrow screen they are a bar at the bottom: symbol above word, equally
  wide, clear of the edge of the phone (`env(safe-area-inset-bottom)`). The
  main button then floats at the lower right, 54 px, above the bar.
- Every tab has an address (`/lares/rules`), so that Back, a reload and a
  bookmark work. They are a `tablist` with arrow keys, Home and End.

**Today, from top to bottom.**

1. The **status field**: one sentence on how things are, and a short second
   line.
2. **Needs you** (`Braucht dich`): what somebody has to look at, each with one
   or two buttons. Without anything to do the block is not there.
3. The content.

**Width.** Content is at most 1240 px wide, in one column on a narrow screen. A
calendar or a floor plan may use the whole width. Nothing scrolls sideways at
320 px.

**Empty tab.** The colour icon, one sentence, one button that leads on.

## Colours

| For | Light | Dark |
|---|---|---|
| Surfaces, text, lines | theme variables of Home Assistant | the same |
| Filled: active tab, main button | `#44739E`, text white | `#44739E`, text white |
| Blue text and lines | `#44739E` | `#84D1FD` |
| Status *in order*, check mark | `#84D1FD` at 27 % | the same |
| Status *notice*, exclamation mark | `#FF9800` at 20 % | the same |
| Status *problem*, cross | `#DB4437` at 17 % | the same |

- **A page sets `--primary-color` to the blue** on its own root, through a
  variable a theme can override. A card shown on the page takes it over
  without knowing about it.
- **A card on a dashboard keeps the primary colour of Home Assistant**, because
  cards of others stand beside it. Shapes and status colours are the same.
- **Yellow (`#FFD700`) is the sun** and nothing else, as in the icons.
- **Colours of people belong to people.** Extensions that show the same person
  use the same colour.
- **Scales of measurements stay as they are**, for example the colours of a
  rain radar.

```css
:host {
  --page-accent: var(--ha-family-accent, #44739e);
  --page-accent-text: var(--ha-family-accent-text, #44739e);
  --primary-color: var(--page-accent);
}
:host(.dark) {
  --page-accent-text: var(--ha-family-accent-text, #84d1fd);
}
```

## Sizes

| What | Steps |
|---|---|
| Text | 13 px beside the point, 15 px normal, 18 px titles and status |
| Weight | 400 and 600 |
| Space | 4, 8, 16 and 24 px |
| Corners | 16 px for boxes on a page, full for buttons and tabs |
| Area to tap | at least 44 px |

Only the big number of a card may be larger. A card on a dashboard takes its
corners from `--ha-card-border-radius`. Boxes have a 1 px line in
`--divider-color` and no shadow. Numbers that change use
`font-variant-numeric: tabular-nums`.

## Words

Short and factual, in English and German, following the language of the user.
The joke stays in the name: none in states, errors or buttons. A button says
what it does.

## Entry in the sidebar of Home Assistant

The sidebar draws symbols in one colour, so the colour icon does not work
there. Every extension has a one-colour symbol with the motif of its icon:

| Symbol | Extension | Changes |
|:-:|---|---|
| <img src="icons/sidebar/dead-parrot-ok.svg" alt="" width="48" /> <img src="icons/sidebar/dead-parrot-notice.svg" alt="" width="48" /> <img src="icons/sidebar/dead-parrot-problem.svg" alt="" width="48" /> | Dead Parrot | flies: in order, sits: notice, hangs: problem |
| <img src="icons/sidebar/cunning-plan.svg" alt="" width="48" /> | Cunning Plan | no |
| <img src="icons/sidebar/silly-walks.svg" alt="" width="48" /> | Silly Walks | no |
| <img src="icons/sidebar/lares.svg" alt="" width="48" /> | Lares | no |
| <img src="icons/sidebar/bright-side.svg" alt="" width="48" /> | Bright Side | no |

- **Only an extension that reports problems shows a state there.** Today that
  is Dead Parrot. It also puts the number of entries under *Needs you* behind
  its name, *Dead Parrot (1)*, because a pose alone explains nothing to
  somebody new.
- **No script that changes the structure of the sidebar.** It would break with
  an update of Home Assistant.

**How it works** (read in the source of Home Assistant 2026.12 and its
frontend, not yet tried; prove it on a test instance before a release):

- The symbols are an icon set, `window.customIcons['<name>']`, in a small
  module of its own that is registered with `frontend.add_extra_js_url`. An
  icon is `path`, and `secondaryPath` for the lighter part at half opacity;
  the SVG files have exactly these one or two paths.
- The module has to be there before the sidebar draws, or the place stays
  empty. Check a cold start and a slow phone.
- `frontend.async_register_built_in_panel(..., update=True)` changes name and
  symbol while Home Assistant runs. A name or symbol the user has set wins.
- **Such a change rebuilds the page if it is open.** The page keeps its state
  outside the element (tab in the address, unsaved input in the module), and
  the server only reports a real change.

**Drawing one:** start from the colour icon, 24 × 24, filled shapes only. Bodies
have to be right: legs of equal length, both feet pointing forward. Look at it
at 24 px on light and dark.

## When

New pages and cards follow this from the start. What exists is brought in line
with the next release that touches it. A page that is not released yet is
brought in line before its first release.
