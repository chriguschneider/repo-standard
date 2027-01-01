# Icons

Every repo gets an icon, and all icons are one family: the same ground, the
same few colours with a fixed meaning, the same flat shapes. Whoever sees two
of them side by side should see that they belong together.

## The family

| Icon | Repo | What it shows |
|:-:|---|---|
| <img src="icons/hass-meteoswiss-radar.svg" alt="" width="64" /> | [`hass-meteoswiss-radar`](https://github.com/chriguschneider/hass-meteoswiss-radar) | raindrops on a radar screen, the sweep in orange |
| <img src="icons/hass-meteoswiss-weather.svg" alt="" width="64" /> | [`hass-meteoswiss-weather`](https://github.com/chriguschneider/hass-meteoswiss-weather) | a rain cloud in front of the sun |
| <img src="icons/weather-station-card.svg" alt="" width="64" /> | [`weather-station-card`](https://github.com/chriguschneider/weather-station-card) | a temperature curve across sun and cloud |
| <img src="icons/hass-cunning-plan.svg" alt="" width="64" /> | [`hass-cunning-plan`](https://github.com/chriguschneider/hass-cunning-plan) | a calendar sheet that is a sly fox, with ears and a tail |
| <img src="icons/hass-bright-side.svg" alt="" width="64" /> | [`hass-bright-side`](https://github.com/chriguschneider/hass-bright-side) | a house whistling in the sun, one side of its roof lit |
| <img src="icons/hass-silly-walks.svg" alt="" width="64" /> | [`hass-silly-walks`](https://github.com/chriguschneider/hass-silly-walks) | a man in a bowler hat on a silly walk, seen by a sensor |
| <img src="icons/hass-dead-parrot.svg" alt="" width="64" /> | [`hass-dead-parrot`](https://github.com/chriguschneider/hass-dead-parrot) | a parrot hanging upside down from its perch |
| <img src="icons/hass-lares.svg" alt="" width="64" /> | [`hass-lares`](https://github.com/chriguschneider/hass-lares) | a winking python guarding a hazelnut |
| <img src="icons/hass-bora-dryer.svg" alt="" width="64" /> | [`hass-bora-dryer`](https://github.com/chriguschneider/hass-bora-dryer) | laundry on a line |
| <img src="icons/hoval-ultrasource-ha.svg" alt="" width="64" /> | [`hoval-ultrasource-ha`](https://github.com/chriguschneider/hoval-ultrasource-ha) | heat from the ground into the house |
| <img src="images/icon.svg" alt="" width="64" /> | `repo-standard` | a branch that passed its checks |

The files in [`icons/`](icons/) are copies for this overview. The source of
each icon is the SVG in its own repo.

## Colours

A colour says what a shape *is*. Do not pick one because it looks nice.

| Colour | Hex | Meaning |
|---|---|---|
| Blue | `#44739E` | the ground, in every icon |
| White | `#FFFFFF` | the thing itself: the device, the sheet, the house, the drops |
| Light blue | `#84D1FD` | the surroundings, or what the thing is compared with |
| Orange | `#FF9800` | the one point the repo is about |
| Yellow | `#FFD700` | the sun, and nothing else |

They come from the
[weather station card](https://github.com/chriguschneider/weather-station-card),
where they already are the colours of the chart. An icon needs no more than
four of them; three are better.

## Drawing rules

- **One idea.** Say in one sentence what the repo does and draw that sentence.
  If it needs a second sentence, it is too much for an icon.
- **Grid 256 × 256**, ground `<rect width="256" height="256" rx="56" fill="#44739E"/>`
  as the first shape. Keep the drawing about 30 px away from the edge.
- **Flat.** No gradients, shadows, outlines around filled shapes, text or
  embedded pictures. A lighter layer is a palette colour with `opacity`.
- **Thick lines with round ends**: 10 to 20 px, `stroke-linecap="round"`.
  Thinner lines are only for detail that may disappear when small.
- **Round corners**: 10 to 20 px on rectangles inside the drawing.
- **Orange once.** If two things are orange, neither is the point.
- **Readable at 24 px.** Home Assistant and HACS show the icon small. What
  cannot be recognised there comes out of the drawing.
- **No foreign logos**, no coats of arms, no brand marks, even when the repo
  talks to that brand's device. Draw what the device does.

## A new icon, step by step

1. A rendered repo already has the template as `docs/images/icon.svg`
   ([source](../common/docs/images/icon.svg)): ground, one white, one light
   blue and one orange shape, each with a comment. An old repo gets a copy of
   it at the same place.
2. Draw two to four variants of the idea and look at them next to the family
   above. The owner picks one.
3. Put the chosen drawing into `docs/images/icon.svg`, plain hand-written
   SVG with `fill` and `stroke` attributes, without the comments of the
   template.
4. Check it, render the PNGs and look at the small sizes on light and dark:

   ```bash
   python3 icon.py ~/code/my-tool --preview /tmp/icon.png
   ```

   For a Home Assistant integration this writes `brand/icon.png` (256 px) and
   `brand/icon@2x.png` (512 px); Home Assistant shows them from version 2026.3
   on, after a restart. A card or a tool needs no PNG. The script needs
   `rsvg-convert` (package `librsvg`, on Debian and Ubuntu `librsvg2-bin`).
5. The README starts with the icon, 120 px wide, through its raw GitHub
   address, because HACS shows the README outside GitHub. The template has
   the line; write a real `alt` text ("My Tool icon: what it shows").
6. SVG and PNGs go into the same commit. Where users see the icon, it gets a
   changelog entry.
7. Add it to the family here: `python3 icon.py ~/code/my-tool --gallery` copies
   the SVG, the table row is written by hand.

`check.py` reports a repo that still has the placeholder, that has no icon, or
whose icon breaks a rule a script can judge (grid, ground, palette, flat
shapes). Whether it is a good icon stays a human decision.

`website` and `webapp` also carry a favicon or app icon
(`public/favicon.svg`, `static/icons/icon.svg`). Those belong to the product,
not to the repo, and may look different.

## Your own family

If you use this standard for your own repos, change the ground and the palette
in `icon.py`, the template and the table above, and keep the idea: few
colours, each with one meaning.
