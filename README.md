# The World of Niccolò

An independent reader-built tribute to Dorothy Dunnett’s *House of Niccolò*.

[Explore the pilot on GitHub Pages](https://eldrgeek.github.io/niccolo-world/) · [Contribute a research note](https://github.com/eldrgeek/niccolo-world/issues/new?template=research.yml)

**Can a letter change the fate of a bale of cloth?** In this five-minute pilot you’re on a boat at Damme in September 1459. You decide how to get word to Bruges. From above, you can watch the letter and cargo move. Sit down at the clerk’s desk and everything that hasn’t reached Bruges disappears.

For offline use, download the project and open **index.html** in a browser. No installation, sign-in or AI subscription is needed. Source links open external sites that may contain spoilers.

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
- [index.html](index.html) holds the accessible controls and an original SVG route diagram. [style.css](style.css) sets the layout.
- Run `node export.js` to create a self-contained HTML copy for a reading group.
- Run `node --test tests/*.test.js` with Node 22 or later. Tests cover the evidence filters, the clerk’s knowledge, both paths, the return from a port and the research prompt. Interface tests use simulated elements. They do not render a browser.
- [AGENTS.md](AGENTS.md) is a short guide for an AI working alongside a contributor. The [research note](.github/ISSUE_TEMPLATE/research.yml) is ready for use in a GitHub repository with Issues enabled.

## Credits and reuse

This pilot was developed with OpenAI Codex. The [code license](LICENSE) is MIT. The [credits](CREDITS.md) identify the generated illustration, original material and outside sources. This independent study has no affiliation with the author’s estate, publishers or the Dorothy Dunnett Society.
