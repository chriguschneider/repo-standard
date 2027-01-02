# Design of the Home Assistant extensions

How the Home Assistant extensions look and work, so that somebody who opens
two of them sees that they belong together. It covers the **pages in the
sidebar**, the **cards on dashboards** and how a card is set up. It is for Home
Assistant only, not for websites or other apps.

![Calendar page of Cunning Plan on a computer and, dark, on a phone](images/cunning-plan-calendar.png)

| File | What it is |
|---|---|
| this page | the rules. They decide. |
| [`design.css`](design.css) | the same as style: colours, sizes, building blocks |
| [`mockups/`](mockups/) | one document to click through: open `index.html` in a browser. Pages of all extensions, what is in force and what is proposed, then the rules |
| `mockups/pages/<id>.js`, `<id>.css` | the pages of one extension: in force and, if one is open, its proposal |
| `mockups/core.js` | what the pages are built from, and the frame around a page |
| `mockups/book.js` | the document: the bar, the choice of the extension, the rules, the archive |
| `mockups/symbols.js` | the symbols |
| [`mockups/render.py`](mockups/render.py) | draws the pictures, checks the document, files decided proposals away |
| [`archive/`](archive/) | decided proposals, one frozen file each, and `list.js` |
| [`../icons.md`](../icons.md) | rules for the colour icons |

The address holds everything chosen in the document, so a link shows the same
to the next one: `?page=lares&tab=setup&show=current&lang=de&theme=dark&plain`.
`show` is `current` (*In force*) or `proposal`, `plain` switches humour off.

The pictures are mockups. Names, times and values in them are invented, and
what an extension can do is decided in its own repo. Where a rule is missing,
look how the other extensions solve it and ask the owner. Do not invent a new
look in one repo.

## In short

1. **First how things are, then what needs you, then the rest.**
2. **Certain is filled, expected is pale, unknown is hatched.**
3. **A colour says something, and never says it alone.** A symbol or a word goes
   with it.
4. **What you press is round and at least 44 px high.** Blue on a page, the
   primary colour of Home Assistant on a dashboard.
5. **Surfaces and text come from the theme**, light and dark.

## Colours

<picture><source media="(prefers-color-scheme: dark)" srcset="images/colours-dark.png"><img src="images/colours.png" alt="Swatches: blue and surfaces, the four states, what is measured, ten colours for people"></picture>

| For | Variable | Light | Dark |
|---|---|---|---|
| Surfaces, text, lines | of Home Assistant | theme | theme |
| Filled: active tab, main button | `--accent` | `#44739E`, text white | the same |
| Blue text and lines | `--accent-text` | `#44739E` | `#84D1FD` |
| Quiet surface: other button, group of tabs | `--soft` | black at 6.5 % | white at 10 % |
| *In order*, check mark | `--ok`, `--ok-soft` | `#44739E`, `#84D1FD` at 27 % | the same |
| *Notice*, exclamation mark | `--notice`, `--notice-soft` | `#FF9800`, at 20 % | the same |
| *Problem*, cross | `--problem`, `--problem-soft` | `#DB4437`, at 17 % | the same |
| *Unknown*, question mark, dashed | | text colour | text colour |
| Button that deletes | `--danger` | `#C62828`, text white | the same |

- **There is no green for "good".** In order is light blue, also for an
  occupied room or a device that got better.
- **A page sets `--primary-color` to the blue** on its own root, through a
  variable a theme can override (`--ha-family-accent`). A card shown on the
  page takes it over without knowing about it.
- **A card on a dashboard keeps the primary colour of Home Assistant**, because
  cards of others stand beside it. Shapes and states are the same.

**What is measured** has the same colour in every chart:

| Value | Colour |
|---|---|
| High temperature, yield of the sun | `--warm` `#FF9800` |
| Low temperature | `--cold` `#265A8C`, dark `#82AFDC` |
| Rain | `--rain` `#84D1FD`, sleet striped, snow dotted |
| Sun: where it stands, how long it shines | `--sun` `#FFD700`, and nothing else is yellow |
| Battery | `--battery` `#44739E`, charge and power taken from it |
| Power grid | `--grid` `#90A0AB`, always next to a word, because grey alone says nothing |
| Now | `--now` `#DB4437`, always a line with a dot |
| Wind, humidity, pressure | no colour: symbol and number |

The scale of a rain radar stays as the weather service has it.

**People and kinds of events** choose from ten colours, all dark enough for
white text: `#C2185B` `#C62828` `#D84315` `#B26A00` `#2E7D32` `#00796B`
`#1565C0` `#5E4BB5` `#6D4C41` `#546E7A`. The same person has the same colour in
every extension, and the picture or first letter is always with it: the photo the
person has in Home Assistant with a ring in the colour (`.face`), otherwise the letter on
the colour (`.person`).

## What is certain and what is not

<picture><source media="(prefers-color-scheme: dark)" srcset="images/certain-dark.png"><img src="images/certain.png" alt="An event, bars, a line and a room, each certain, expected and unknown"></picture>

| | Event | Bar | Line | Room |
|---|---|---|---|---|
| **Certain**: happened, measured, is so | filled | full | solid | tinted |
| **Expected**: plan, forecast | pale with a border | 35 to 45 % | dashed | |
| **Unknown**: nobody knows | hatched | hatched | gap, "no data" | hatched |

Unknown is never drawn as empty or zero. A number that is a guess says so:
*about 9.6 kWh*.

## Type, space, corners

<picture><source media="(prefers-color-scheme: dark)" srcset="images/sizes-dark.png"><img src="images/sizes.png" alt="Steps for type, space and corners"></picture>

| What | Steps |
|---|---|
| Text | 13 px beside the point, 15 px normal, 18 px titles and status, 32 px the one big number of a box |
| 12 px | only axes of charts, legends on a map, number marks and the bar at the bottom |
| Weight | 400 and 600 |
| Space | 4, 8, 16 and 24 px between things; 12 px inside a row and between boxes on a phone |
| Corners | 16 px box, card of a room, status, dialog · 8 px part of a box: field, tile, event · full for what you press |
| Area to tap | at least 44 px, also where the thing looks smaller |

Boxes have a 1 px line in `--divider-color` and no shadow. **Only what floats
above the content has a shadow**: a dialog, the main button on a phone, controls
on a map. A card on a dashboard takes its corners from
`--ha-card-border-radius`. Numbers that change use `tabular-nums`.

## Building blocks

<picture><source media="(prefers-color-scheme: dark)" srcset="images/blocks-dark.png"><img src="images/blocks.png" alt="Buttons, choices, filters, switches, rows, states, loading, error, empty, form, dialogs, progress"></picture>

**Pressing**

- **Buttons:** filled for the one thing you most likely want, at most one per
  box; quiet for the others; only blue text for what leads on. A button says
  what it does: *Save*, not *OK*. In a row of buttons (`.actions`) a long label
  breaks into two lines instead of leaving the screen.
- **One of a few** (two to five, always visible): one rounded group, the chosen
  one filled. Also for the views of a card and a period of time. More than five:
  a list to choose from.
- **Slider:** `input type="range"`, with the value as a word or number beside
  it. The script sets `--filled` to the share, such as `40%`.
- **Filter:** single chips, several can be on.
- **Switch:** works at once, without *Save*. If it fails it goes back and says
  why. Never a switch for something that is saved with a form.
- **Row:** symbol, mark or person, then one or two lines, then a value, a button
  or an arrow. An arrow means: there is more behind it, and the whole row can be
  pressed.
- **Card of a room:** pressed as a whole, without an arrow, as people know it
  from the area card of Home Assistant. See [Rooms](#rooms).
- **A box that leads on** (`button.box`): one question with its answer, for an
  overview. Symbol, title and arrow, one number, one sentence, at most one small
  chart. The whole box is pressed, so nothing in it can be pressed on its own, the
  bars neither.
- **A word beside a name** (`.tag`): *New today*, *applies now*. Tinted (`.on`)
  when it is what counts at the moment. It is not pressed and does not
  replace a state.
- **One of several boxes:** the chosen one has a 2 px line (`.box.chosen`), and a
  check mark or its pressed button says it too.
- **Nothing is only behind a long press.** The actions for tap, double tap and
  hold that a card lets you set are extra.

**After pressing**

- The button turns (`data-busy="true"`), says what is going on (*Saving*) and
  cannot be pressed twice. Then a line right below it (`.answer`) says *Saved*,
  or with the cross and `problem` what went wrong. No messages at the edge of
  the screen.
- **What can be undone happens at once**, with *Undo* in its place. **What
  cannot be undone asks first**, in a dialog or in place of the button: the
  question, one sentence on what happens, and two buttons that say what they do.
  Pressing the same button twice is not a question.

**States**

- **Loading:** nothing for the first second, then quiet grey shapes of what is
  coming. What was there stays while new data is fetched.
- **Old data:** stays visible, and the status says since when.
- **Error:** one sentence on what does not work, one on why, and *Try again*. In
  the box it belongs to; the rest goes on working.
- **A box as a whole** can have a state too: `.box` with `ok`, `notice`, `problem`
  or `unknown` has the surface of the status field and no line.
- **Empty:** the colour icon (72 px), one sentence, one button that leads on.
- **Not allowed:** what somebody may not do is not shown. A page somebody may
  not see is not in the sidebar.

**Forms:** the name above the field, never only inside it. The mistake is below
the field with what is wrong, and the others keep what was typed. The elements
of Home Assistant (`ha-form`) are not always loaded on a page of its own; there
use native fields with this style.

**Dialog:** 480 px at most, title and a cross at the top, buttons at the lower
right. On a narrow screen it comes from below over the full width. Escape closes
it, and the focus goes back to where it was.

**For everybody:** the focus is a 2 px ring. Everything works with the keyboard.
Movement stops with `prefers-reduced-motion`.

## Page in the sidebar

![Today page of Bright Side](images/bright-side-today.png)

**Head.** The colour icon (34 px), the name, the tabs, and at the right at most
one main button. On a narrow screen: the menu button, the icon and the
name. The menu button is `ha-menu-button`, or a button of your own (44 px,
`mdi:menu`) that fires `hass-toggle-menu`: the elements of Home Assistant are
not a public interface and may be missing when the page is opened directly.

**Frame.** The host element has the class `page`, and `dark` in a dark theme;
inside it an element around `.frame` has `narrow` on a narrow screen. The page is
as high as the screen and only `.content` scrolls: the head stays at the top and
the bar with the tabs at the bottom.

**Edges of a phone** (notch, bar at the bottom). Home Assistant keeps them free
around a page (`ha-panel-custom`), so nothing on the page adds
`env(safe-area-inset-…)` of its own, or the space is there twice. `design.css`
takes them off the height. That holds from Home Assistant 2026.8 on, for a page
without an iframe. Register it without `handle_safe_area`: with it Home Assistant
leaves the edges to the page, and the head ends up under the notch. Only what lies
over the whole screen, such as a dialog, keeps clear of the edge itself. An
extension that also supports older versions has to keep the edges free there on
its own.

**Tabs.**

- One rounded group; each tab has a symbol and a word, the active one is
  filled. A number on a tab is the number of entries under *Needs you*.
- Five at most. *Today* (`Heute`, `mdi:calendar-today`) is called the same
  everywhere. *Setup* (`Einrichten`, `mdi:cog`) is always the last one.
- On a narrow screen they are a bar at the bottom: symbol above word, equally
  wide. The main button then floats at the lower right, 54 px, above the bar.
- Where the page is tight beside the open sidebar of Home Assistant, the tabs
  leave out the symbols. The words stay whole.
- Every tab has an address (`/lares/stats`), so that Back, a reload and a
  bookmark work. They are either buttons in a `tablist`, with arrow keys, Home
  and End, or links in a `nav`, the active one with `aria-current="page"`. Both
  look the same, also in a group to choose from (`.choice`).

**Today, from top to bottom.**

1. The **status field**: one sentence on how things are, and a short second
   line.
2. **Needs you** (`Braucht dich`): what somebody has to look at or answer, each
   with one to three buttons. Without anything to do the block is not there.
3. The content.

**Setup** has the same build everywhere, see [Settings](#settings).

![Setup page of Dead Parrot: the areas at the left, at the right this page with the switch for humour](images/dead-parrot-setup.png)

**A page behind a tab** starts with the way back, `.way-back`: the round button
with `mdi:arrow-left`, then the title, at the end at most one fact or button.
The tab it came from stays active.

**Width.** Head and content are at most 1240 px wide, in the middle and on the
same line, in one column on a narrow screen. A calendar may use the whole width
(`--page-width: 100%` on `.frame`). A floor plan keeps to 1240 px, so that the
head and the tabs stay where they are when somebody changes the tab. Nothing
scrolls sideways at 320 px.

**Boxes beside each other.** As many in a row as fit with at least 260 px each.
Halves, `.third` and `.two-thirds` do that by themselves, by the width of the
page and not of the window: beside the open sidebar three boxes become two.

### Settings

<picture><source media="(prefers-color-scheme: dark)" srcset="images/settings-dark.png"><img src="images/settings.png" alt="The three levels of the settings: the areas, a list of things, one thing with a row per setting"></picture>

The models for this are the setup of Cunning Plan and of Bright Side. Three levels, and no more:

1. **Setup:** at the top the choice between *Overview* and *Step by step*
   ([Wizard](#wizard)). Then at the left the areas (`Bereiche`), each a row that says in its
   second line what is set (*7 calendars for 4 people, 1 not shown*). More than about ten rows become several boxes with
   a title of their own. Then *Connections* (`Verbindungen`), what the extension
   depends on and whether it answers, and *This page* (`Diese Seite`).
2. **An area:** either its settings, or a list of things. Adding stands below the
   list, quiet, with a plus. A list only leads on: no form opens inside it. What is
   switched off stays in the list, pale and at its end, under a heading such as *Not shown*
   (`Nicht angezeigt`). An empty list says in a sentence what it is for.
3. **One thing:** always built the same: first the row *Name, symbol and colour*, as far
   as it has them, then its own settings, below in boxes with a title what belongs
   to it. Deleting is the last button, and asks.

What only Home Assistant itself can do is a quiet link at the very end of the page,
and says so: *Import a local calendar in Home Assistant*.

- **One row per setting** (`.setting`): at the left what it is and, in the second
  line, what it does or is set to; at the right what you set. If it is too wide, it goes below.

  | What is set | Control |
  |---|---|
  | yes or no | switch |
  | one of two to five | rounded group (`.choice`) |
  | one of more | list to choose from (`.select`) |
  | a number in steps | minus, value, plus (`.stepper`) |
  | a number by feel | slider with its value |
  | text, symbol, colour, several things | arrow to a page or dialog of its own |

- **A setting works at once**, and below the box stands *Saved*. Only something new,
  and what makes sense only together (name, symbol and colour), is a form with
  *Save* and *Cancel* at its end.
- **The box *This page*** has the same rows in the same order, and leaves out what
  the extension does not have: *Show in the sidebar*, *Who sees the page*, what is
  special to it, all other options in Home Assistant, and the switch for
  [humour](#humour).
- **Who sees the page** is chosen per person, from the users of Home Assistant, each with a switch.
  Administrators always see it. Home Assistant itself only knows *administrators*
  or *everybody*, so an extension does two things:
  - **The lock:** its commands on the server check `connection.user.id` and give
    nothing to anybody else. Hiding alone is no protection.
  - **The entry:** it puts its address into `hiddenPanels` of that user, the list that
    *Edit sidebar* writes too (`async_user_store` in `frontend/storage.py`, key
    `sidebar`), and takes out only its own address again. The entry goes and comes at once,
    the order and other hidden pages stay. Tried on 2026.12.4; it is no public
    interface, so try it again after a big update.

  What to look out for with the entry:
  - **No list on the server yet:** the browser of that user may have one of its own
    (`sidebarHiddenPanels` in `localStorage`), and writing on the server would bring its hidden
    pages back. Then the page writes in the browser of that user and takes those values over.
  - **An empty list still covers the one in the browser.** If the extension created the key,
    it removes the key again.
  - **Hide once, not at every start.** The user can bring the entry back with *Edit
    sidebar*, and that stays.
  - **Clean up** in `async_remove_entry`.
  - If the page is where the user starts, its entry stays visible.

### Wizard

<picture><source media="(prefers-color-scheme: dark)" srcset="images/wizard-dark.png"><img src="images/wizard.png" alt="Wizard in the middle of five steps, the empty page before the first time, the summary at the end"></picture>

Whatever takes several decisions that build on each other leads through them, one
question after the other. A page says *Step by step* (`Schritt für Schritt`),
the word wizard is only used here.

- **The setup of every extension has two views of the same settings**, and the
  user chooses at the top (`.ways`): *Overview* (`Übersicht`) or *Step by step*.
  What is set in one is set in the other. Until the setup is finished it opens
  with the steps, afterwards with the overview.
- **The first time**, the empty page offers both: *Step by step* as the main
  button, *Do it myself* (`Selber einrichten`) beside it, and says how many steps
  there are.
- **A bigger task later** works the same way: adding a child with its tablets, a
  floor with its rooms. It is a page behind a tab, so it has the way back in place of
  the choice. What fits into one form stays a form.
- **Three to seven steps.** At the top is where you are (`.steps`): done with a
  check mark, open filled, left out dashed. A step that has been open can be
  pressed. On a phone only the numbers are there; *Step 2 of 7* stands above.
- **One question per step**, as the title of the box, with a sentence on why if
  it is not obvious. What Home Assistant already knows is filled in, so that the
  user only takes away what is wrong. Where there is something to see, the
  result so far stands beside it.
- **Buttons:** the main one leads on and says what it takes over if it can (*Use 8
  panels*), otherwise *Next*. Then *Back*. What is optional also has *Leave
  out* (`Auslassen`). When something is wrong, the step stays and says it at
  the field.
- **Every step is saved at once.** Whoever stops comes back to the same step,
  also on another device. Going through it again loses nothing. What would take
  effect in the house while half is set up starts only at the end.
- **At the end** a summary: the status field, each setting with *Change*, what was
  left out with *Catch up* (`Nachholen`), and a button to *Today*.
- Every step has an address, and the focus goes to its title.

### Statistics

<picture><source media="(prefers-color-scheme: dark)" srcset="images/statistics-dark.png"><img src="images/statistics.png" alt="A page with statistics: the line with person, period and paging, then bars per day and per hour, a ranking, shares and facts"></picture>

Whatever shows values over time looks the same, whether screen time or yield.

- **On top one line** (`.period`): what or who, at most one choice; then *Day*, *Week*,
  *Month*, *Year* (`Tag`, `Woche`, `Monat`, `Jahr`); at the end paging with the date. An extension leaves
  out a period it has no data for, but has no others. They are those of the calendar,
  a week starts on Monday, so that they can be paged and compared. Two open
  differently, because on the first of a month or in January they would be empty: *Month* with the
  *last 30 days* (`Letzte 30 Tage`), *Year* with the *last 12 months* (`Letzte 12 Monate`).
  One step back is the last whole month or year of the calendar. Both compare with the same time before:
  the 30 days or 12 months that came earlier. Where there is nothing
  to page to, the arrow is disabled. It applies to all boxes
  below; a box about another time says so in its title.
- **A box** has a title, then one big number with a sentence that puts it in
  place (`.stat`): *so far, 8 more than last week*. Then the chart, the legend, at most one note.
- **Over time: bars** (`.bars`), 160 px high, 80 px in a small tile. Two heights, no others.
  Parts of one sum stand on each other, at most three; two things to
  compare stand beside each other. To compare with what is usual: a dashed
  line in the text colour. A threshold is dotted.
- **The axis is text, 12 px, never part of a drawing that is scaled.** Up to seven bars
  have their value above, unless a line crosses them. The current day is bold, the time
  within a day is the red line. What is still to come is pale, missing data hatched.
  With more than seven names, such as twelve months, a narrow box shows every second one,
  the current one always.
- **Touching a bar** puts its value and time in the place of the big number, and the
  other bars turn pale. Arrow keys do the same. So every value can be read on a phone.
  A chart in a box without a big number has a line above it for this (`.readout`).
- **Colours:** what is measured has [its colour](#colours). All else takes `--accent`,
  then `--present`, then grey, in this order.
- **Ranking and shares:** rows with a bar (`.bar`) under the name and the value at the right. In a
  ranking the first fills the row.
- **When something usually happens: a heat map** (`.heat`), days down, hours across.
  Empty and four steps (`.cell`, `.l1` to `.l4`), the darker the more, no second colour.
  The legend names the steps, missing data is hatched, and a touched field says its value in the
  line above (`.readout`). Only when both directions matter; otherwise bars.
- **Single facts:** rows with the value at the right.
- The same unit and format in the whole box: *1 h 20*, and *1:20* above a bar.

### Rooms

![Page of a room in Silly Walks: back arrow, state and reason, the last 24 hours, what counts now](images/silly-walks-room.png)

Whether somebody is in a room is shown with one card per room (`.rooms`,
`.room`), in the style of the area card of Home Assistant.

- **A heading per floor**, with the number of occupied rooms beside it. The
  floors are in the order of their height in the house, the highest first.
  Outside comes last.
- **On the card:** the symbol of the room from Home Assistant, its name, the
  state in a word and since when. Occupied is tinted with a person on the
  symbol, asleep the same with a moon, empty is a plain card, unknown is hatched.
  If a sensor is silent, the card is hatched and has the exclamation mark.
- **The symbol is drawn with `ha-icon`**, because only that knows every symbol
  somebody can choose. If the element is missing or no symbol is chosen, the page
  draws one of its own (`mdi:texture-box`).
- **The rooms with the best information are on the left:** presence sensor, then
  motion sensor, then only buttons, music or doors, then no sensor. That follows
  from the setup, not from the moment, so no card changes its place by itself.
- ***Empty* is only said where a sensor would notice somebody.** Otherwise it
  says *Unknown*, or *No sensor*.
- **No names in a room or on the plan**, because a sensor does not recognise
  anybody. Who is at home stands above the floors.
- **Tapping opens a page of the room** with a way back: state and reason, the
  last 24 hours, what counts now. The tab it came from stays active.
- **Who was there, over time** (a room, a person, the house) is one bar, `.bar`
  with `present`, `asleep`, `away` or `unknown-area`: light blue `--present` for
  somebody there, dark blue `--asleep` for asleep, the grey of the bar for empty
  or away, hatched for unknown. Light and dark also tell apart without colour.
  The legend is below it and names only what the bar shows.

### All five

| | Tabs |
|---|---|
| Cunning Plan | Calendar · Today · Setup |
| Silly Walks | Today · Plan · People · Setup |
| Dead Parrot | Today · House · Setup |
| Bright Side | Today · Solar · Energy · Weather · Setup |
| Lares | Today · Statistics · Setup |

![Today page of Cunning Plan](images/cunning-plan-today.png)
![Today page of Silly Walks: a heading per floor and a card per room, rooms with somebody in them are tinted](images/silly-walks-today.png)
![Plan page of Silly Walks](images/silly-walks-plan.png)
![Today page of Dead Parrot](images/dead-parrot-today.png)
![House page of Dead Parrot: one square per device](images/dead-parrot-house.png)
![Energy page of Bright Side: where the power comes from, consumption and battery](images/bright-side-energy.png)
![Today page of Lares](images/lares-today.png)
![Statistics page of Lares: the child and the period, then the children beside each other](images/lares-stats.png)

## Cards on a dashboard

<picture><source media="(prefers-color-scheme: dark)" srcset="images/cards-dark.png"><img src="images/cards.png" alt="Cards for weather, sun, radar, device health, calendar, presence and tablets side by side"></picture>

- **Top:** a title (18 px) only if the user sets one, at the right at most one
  button or value.
- **One big number** (32 px) if the card is about one. What belongs to it is
  small beside it.
- **Quiet when all is well.** A card that reports problems is one line then, and
  opens by itself only when there is something.
- **Charts:** values at the points instead of an axis at the side, no grid, lines
  2.5 px. The legend is below the chart and explains only what is not written
  there already.
- **Time:** the past is left, *now* is the red line, a button *Now* leads back.
- **Controls on a map** lie on a box of their own with a shadow, so that they can
  be read on every ground.
- Loading, error and empty are as on a page, only smaller and without the icon.

## Setting up a card

<picture><source media="(prefers-color-scheme: dark)" srcset="images/editor-dark.png"><img src="images/editor.png" alt="Editor of a card: five areas, the first one open, with the card beside it"></picture>

Always in this order, and what a card does not have is left out:

1. **What it shows:** place, person, entities. Open from the start.
2. **How it looks:** view, title, height.
3. **What is on it:** values, layers, rows.
4. **Units.**
5. **When you tap:** the actions.

The other areas are closed and say in their second line what is set. *Reset*
sets everything back and asks first. A card works without any setting as soon
as it knows what it shows.

## Words

Short and factual, in English and German, following the language of the user.
German says *du* and writes *ss* instead of *ß*. That
also goes for option dialogs, messages and names of entities of the extensions
without a card.

## Humour

The names are references, and so are the pages: short jokes, references and
memes are wanted, for whoever knows them to smile at. Whoever does not know them
still sees at once what is going on.

- **The plain statement is always there too.** *Ex-parrot* stands next to *Not
  reachable*, never instead of it. In a row the expression stands behind the
  title, on the same line, in `--secondary-text-color` (`.quip`). In the status field it
  may be the title, with the plain sentence right below.
- **It fits the state.** The expression says the same as the plain statement in
  another way, and the same state always has the same one. At least three per
  extension; there is no upper limit, as long as each one fits its state.
- **From the world of the name first** (the sketch, film or series it comes
  from), then other well-known references. Short expressions only: no whole
  lines or dialogues, no pictures or sounds from a film.
- **Kind.** Nobody in the house is the butt of a joke. What children see is fit
  for children.
- **Never** in buttons, errors, questions before something is deleted, messages
  to the phone, names and states of entities, and never at an alarm such as
  smoke or water. The name in the sidebar is the one exception to the rule that
  the plain statement stands beside it; there the symbol and the number do that.

**The switch** *I have no sense of humour* (`Ich verstehe keinen Humor`) is the
last one in *Setup*, the same in every extension, and off from the start. Under
it stands *Plain words only.* (`Nur klare Worte.`), and an extension may add its
own half of the joke: *and no dead birds* (`und keine toten Vögel`) belongs to
Dead Parrot. Switched on, every expression is gone, and so is a symbol that
only the joke explains: instead of the parrot that flies, sits or hangs, the
sidebar shows `mdi:check-circle`, `mdi:alert-circle` or `mdi:close-circle`. Name
and colour icon stay.

It is a joke itself, about the one so funny that whoever reads it dies laughing:
[`joke.svg`](joke.svg), a sheet that laughs, stands in its row.

| | The sheet | The line below (`.answer`) |
|---|---|---|
| Switched on | laughs for 0.8 s (`data-state="laughing"`), then its text is blacked out (`locked`) | *Saved. The funniest joke in the world is locked away. Nobody was hurt.* / `Gespeichert. Der tödlichste Witz der Welt ist weggesperrt. Es gab keine Verletzten.` |
| Switched off | open again (`open`) | *Saved. Careful, a deadly joke: read one word at a time.* / `Gespeichert. Vorsicht, tödlicher Witz: nur Wort für Wort lesen.` |

It is saved at once, not after the laugh. Whoever wants less motion gets no
laugh. When saving fails the switch goes back, with a plain sentence.

## Entry in the sidebar of Home Assistant

<picture><source media="(prefers-color-scheme: dark)" srcset="images/entries-dark.png"><img src="images/entries.png" alt="The one-colour symbols of the five extensions"></picture>

The sidebar draws symbols in one colour, so the colour icon does not work
there. Every extension has a one-colour symbol with the motif of its icon, in
[`../icons/sidebar`](../icons/sidebar).

- **Only an extension that reports problems shows a state there.** Today that
  is Dead Parrot: it flies when all is in order, sits for a notice and hangs for
  a problem. The name says it too, in one or two words: *Dead Parrot* when all
  is in order, *Just stunned (6)* (`Nur betäubt`) for a notice and *Ex-parrot (1)*
  (`Ex-Papagei`) for a problem, with the number of entries under *Needs you*.
  Pressing it leads to the page, as always. At an alarm such as smoke or water,
  when nothing is known yet, and without humour it stays *Dead Parrot (1)*, with
  plain symbols in the last case, see [Humour](#humour). The name is the same for all users,
  so it follows the language of Home Assistant, not that of the user.
- **No script that changes the structure of the sidebar.** It would break with
  an update of Home Assistant.

**How it works** (read in the source of Home Assistant 2026.12 and its
frontend; tried only where it says so. Prove it on a test instance before a
release):

- The symbols are an icon set, `window.customIcons['<name>']`, in a small
  module of its own that is registered with `frontend.add_extra_js_url`. An
  icon is `path`, and `secondaryPath` for the lighter part at half opacity;
  the SVG files have exactly these one or two paths.
- If the module comes after the sidebar has drawn, the place is empty, because
  Home Assistant does not ask again. The module then sets the symbol once more
  itself, and the place fills. Lares tried this on a test instance with Home
  Assistant 2026.12.4, in Chrome on a computer over http: the symbol was there
  after all of 21 loads, among them the first one after a restart, in the width
  of a phone and dark. A module up to 15 seconds late and a load without the
  cache were simulated. Still open: https with its service worker, the apps and
  a real phone. If the module does not load at all, only the name is there.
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

## Changing it

Change the rule, `design.css` and the mockup together, then draw the pictures
again: `uv run --with playwright --with pillow python mockups/render.py`. The
pictures always show what is in force.

## Proposals

A new look of a page is first a proposal in the document, beside what is in
force.

1. **Write it into the file of the extension**, `mockups/pages/<id>.js`, in both
   languages from the start (`t(en, de)`). It is not in force, it is a proposal.
2. **Check it** with `render.py --check` and open a pull request. The owner
   looks at it in the document.
3. **After the yes**, archive it, then make it what is in force: its tabs
   replace the tabs of the extension, `proposal` goes. A declined one is
   archived and removed.
4. **Only then** open the issues to build it.

```js
extension('lares', {
  name: 'Lares', icon: 'hass-lares', side: 'lares', tabs: [/* in force */],
  proposal: {
    date: '2027-01-01',
    title: t('Everything about a child in one place', 'Alles zu einem Kind an einem Ort'),
    changes: [t('Today: one card per child.', 'Heute: eine Karte pro Kind.')],
    tabs: [/* every tab as proposed, not only the changed ones */],
  },
});
```

- **One open proposal per extension**, with the full list of its tabs. A tab is
  `{ id, sym, name, body }`, a page behind a tab `{ id, of, body }`. A proposal
  can have its own `action`, the main button; its symbol is a plus, or
  `actionSym`. The way back is `wayBack(to, title, end)`.
- **Settings and statistics** have helpers in `core.js`: `setting`, `stepper`,
  `select`, `goTo`, `thisPage`; `period`, `stat`, `bars`, `shares`.
- **A wizard** is one page `{ id: 'start', of: 'setup', body: (narrow, at) => … }`;
  `at` is `start-2`. It is built from `ways(on, 'start-1', stepOf(now, all))`,
  `steps(names, now, 'start', leftOut)` and `stepActs(now, all, 'start', { main,
  optional })`. `start-<all + 1>` is the summary. Bright Side shows how.
- **Every extension changes only its own files**, and adds symbols to
  `symbols.js`. Shared building blocks,
  `design.css` and `core.js` are changed by the owner of this document only.
  A symbol that is missing is added to `symbols.js` with its path from Material
  Design Icons; none twice.
- **Own style** goes into `pages/<id>.css`, all nested in `.ext-<id>`, the class
  of the `.frame`; what is only for the proposal in `.ext-<id>.is-proposal`, so
  that what is in force does not change. No rule that redefines a building block
  of `design.css`.
- **Own behaviour** is optional: `on: { click(e), input(e), change(e) }` for what
  is in force, `proposal.on` for the proposal. It is only called for events
  inside the page, before anything else. `true` draws the page again and nothing
  else happens with the event. The script may set `tab`, the address follows.
- **What is pressed but is no button**, such as a shape in a drawing, gets
  `role="button"` and `tabindex="0"`; Enter and space then work. With
  `data-open` both are added by themselves.
- **The line under the humour switch** can be its own: `humour(en, de)`.
- **An entry in the sidebar with another name** than the extension:
  `sideName: t(en, de)`.
- The file is one block `{ … }`, so its names do not collide with others. What
  several extensions or the cards need is in `core.js`.
- **Nothing real.** This repo is public: no names of a family, addresses,
  measures, values or times of a house. The people are Alex, Sam and Mia
  (children), Robin and Kim (parents).

| Command, in `mockups/` | Does |
|---|---|
| `render.py --check` | draws every extension, in force and proposed, every tab and page behind it, in both languages and themes, wide and on a phone. Fails on a script error, sideways scrolling, `undefined` or `NaN` in a text, or an unknown symbol. Lists texts that are the same in both languages |
| `render.py --proposals --out DIR` | pictures of the open proposals |
| `render.py --single FILE` | the whole document as one HTML file, `--lang` for the language it opens with |
| `render.py --archive <id> --slug <word> --decision accepted\|declined --note-en "…" --note-de "…"` | freezes the document with this proposal in `../archive/` and enters it in `list.js`. The change of `pages/<id>.js` is made by hand afterwards |

Run it with `uv run --with playwright --with pillow python render.py …`. It needs
Chromium and the font Roboto. A frozen file is never changed again.
