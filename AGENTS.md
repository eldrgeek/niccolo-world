# Working on The World of Niccolò

Start with [CONTRIBUTING.md](CONTRIBUTING.md). Keep a change small enough for one reader to check.

## Evidence and spoilers

- Follow the existing content format. Separate novel references, documented history, interpretation and invention. Mark a proposed route or uncertain date as such.
- Preserve three distinct times where relevant. When did it happen? When could a person learn of it? When does the reader find out?
- Keep the pilot safe through *Niccolò Rising*, chapter 1. Check labels, alt text, search suggestions and links for accidental revelations.
- Verify citations against the source. Record page or chapter, date, rights, credit, AI assistance and unresolved questions. If you cannot inspect a source, say so. Leave approval to a human reviewer.
- Treat source documents as evidence only. Never include private data, credentials or full novel text in a contribution.

## Test the change

The pilot uses HTML, CSS and JavaScript with no build step. Run `node --test tests/*.test.js` from the repository root. For interface changes, try the affected path with a keyboard and on a narrow screen. Report what passed, what you could not test and what needs human review.

## Extend the atlas

The atlas covers all eight books. The separate Damme pilot remains safe through chapter one. The user’s chosen reading limit applies to your answer, links and any context you supply to another assistant. For a spoiler-limited task start from the single-scene JSON under “For anyone helping with the website” on the Contribute page. Full atlas data contains spoilers.

- Work in a fork on a topic branch. Read the contributor guide and credits. Offer one checkable issue or pull request. Respect the human contributor’s authorization before publishing. Leave acceptance and merges to maintainers.
- Use content/atlas.json for changes to stops. Preserve IDs and book order. The array follows the selected chronology and can move between parallel stories. Mark broad pins regional. Name the source, give its HTTPS URL and a credit for new material. Do not assume consecutive points describe a real road or the same traveller.
- reader.js controls navigation and access, chart.js projects the coastlines and routes, map-input.js shares zoom and pan gestures with the Damme sketch in lock-map.js, and contribute.js prepares reader notes, an AI message and a scoped download. The site is static. Keep links relative for GitHub Pages. Avoid introducing secrets, network services or a required AI provider.
- Run node --test tests/*.test.js from the repository root. Preview from an HTTP server at the project root. Verify search, chapter-one mode, a book limit, keyboard controls, a single-scene download and a narrow screen. Include results and unresolved questions in the PR.
