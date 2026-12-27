# The World of Niccolò

An independent reader-built tribute to Dorothy Dunnett’s *House of Niccolò*.

[Introduction](https://eldrgeek.github.io/niccolo-world/) · [Explore the atlas](https://eldrgeek.github.io/niccolo-world/atlas.html) · [At the lock](https://eldrgeek.github.io/niccolo-world/damme.html) · [Share a thought](https://eldrgeek.github.io/niccolo-world/contribute.html) · [Submit a note](https://github.com/eldrgeek/niccolo-world/issues/new?template=reader.yml)

Choose any of the eight books, search for a place or person, or play the journey. Scroll or pinch over the globe, flat map or Damme chart to zoom. Each view also has a slider, plus and minus buttons and a reset. Use **Zoom to** to see the selected place up close. The globe and flat chart share a series of reader-selected scenes. The dividers compare distances. Open **Objects** for a museum or archive record and a question you can investigate with your own AI. The connections mark changes of scene and can switch travellers. The dates and pins are working readings open to correction. Choose a reading limit before exploring to hide later books. The default atlas shows the whole series.

The [timeline data](content/atlas.json) and external discussions contain spoilers. [Contributing](CONTRIBUTING.md) explains how to check a scene, add a place and propose an edit. [Agent instructions](AGENTS.md) and [llms.txt](llms.txt) provide starting points for assistants. No keys, AI provider or database are required.

## One afternoon at Damme

**Can a letter change the fate of a bale of cloth?** In this five-minute pilot you’re on a boat at Damme in September 1459. You decide how to get word to Bruges. From above, you can watch the letter and cargo move. Sit down at the clerk’s desk and everything that hasn’t reached Bruges disappears.

For the offline pilot, download the project and open **damme.html** in a browser. To run the entire atlas locally, serve the folder with `python3 -m http.server 8000` and visit http://localhost:8000/. No installation, sign-in or AI subscription is needed. Source links open external sites that may contain spoilers.

## Try it with two readers

1. One of you pays a rider. The other entrusts the note to the boatman.
2. Both stop at closing time, open the clerk’s desk and read the entries aloud. What would you do if this were all you knew?
3. Switch to the atlas. Compare the journeys. Explore the three ports and the historical notes.
4. Investigate [a rather specific question about beer](INVITATION.md). Bring a finding or a disagreement, with or without an AI. [Here’s how](CONTRIBUTING.md).

The boat carrying the Duke’s bath belongs to the novel. The second boat, wet bale, warning and consequences are original inventions. The map is a route diagram. The pilot has two reading settings, history only and through chapter one. There is no hosted discussion, AI service or automatic submission. The contribution form produces a local text file.

## Where this could go

See [A world in one afternoon](VISION.md) for the design, comparable projects, sources and first steps. The long-term ambition is a connected fifteenth century in which a reader can begin anywhere. Dunnett’s eight books give us our first paths through it.

## How it works

- [content/dispatch.js](content/dispatch.js) holds evidence notes, places and two possible courses of the afternoon. Read it first.
- [app.js](app.js) selects the viewpoint, places the cargo and message on the chart, and synthesizes water and a bell when requested.
- [index.html](index.html) and [welcome.css](welcome.css) introduce the project. Existing #stop= links still go directly to their scenes.
- [atlas.html](atlas.html), [reader.js](reader.js), [chart.js](chart.js) and [atlas.css](atlas.css) render the atlas. [contribute.js](contribute.js) creates the selected-stop brief and download in the browser.
- [damme.html](damme.html) holds the accessible controls and an original SVG route diagram. [style.css](style.css) sets the layout.
- Run `node export.js` to create a self-contained HTML copy of the Damme pilot for a reading group.
- Run `node --test tests/*.test.js` with Node 22 or later. Tests cover the evidence filters, the clerk’s knowledge, both paths, the return from a port and the research prompt. Interface tests use simulated elements. They do not render a browser.
- [AGENTS.md](AGENTS.md) is a short guide for an AI working alongside a contributor. The [research note](.github/ISSUE_TEMPLATE/research.yml) is ready for use in a GitHub repository with Issues enabled.

## Credits and reuse

This pilot was developed with OpenAI Codex. The [code license](LICENSE) is MIT. The [credits](CREDITS.md) identify the generated illustration, original material and outside sources. This independent study has no affiliation with the author’s estate, publishers or the Dorothy Dunnett Society.

## Atlas of technology

[Step into the Charetty dye works](https://eldrgeek.github.io/niccolo-world/dye-works.html). Pick a number or a name, try a colour on wool, then trace the materials back from Bruges. Start at [the black cloth](https://eldrgeek.github.io/niccolo-world/dye-works.html#black) to see three trades meet. Each object and each stop has its own address. The imagined room has no plot revelations.

The workshop runs directly from dye-works.html. To add another trail, see [content/dye-works.js](content/dye-works.js). Give each object a stable id, a position in percentages from the top left, a craft, one or more route keys and sources. Route stops go from Bruges towards the origin. Use decimal longitude then latitude, mark a proposed leg with inferred on its destination, and use via only for schematic bends. Keep sources and local uncertainty visible. Run the tests and check both marker and keyboard access.

[Enter Murano](https://eldrgeek.github.io/niccolo-world/murano.html) from “Venetian glass” in the letter or the atlas Objects panel. Inspect eight objects and follow four trades. [Make spectacles](https://eldrgeek.github.io/niccolo-world/murano.html#make/cut) with the slider or arrow keys. Each stage has its own link. The shared room controls in dye-works.js load [the glass collection](content/murano.js) on this page. [spectacles.js](spectacles.js) supplies the bench diagrams and text.
