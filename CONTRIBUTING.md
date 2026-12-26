# Bring one clue

## Add a stop, a source or an object

On the [atlas](https://eldrgeek.github.io/niccolo-world/), find the scene closest to your idea. Choose **Contribute**. You can copy a brief into any AI or download a small JSON file with the current scene. For a first project, check the site of a single regional pin, trace the news of a ship, or find a period object with an open museum record.

1. Open the [atlas note form](https://github.com/eldrgeek/niccolo-world/issues/new?template=atlas.yml). Anyone with a GitHub account can propose a change. The separate Research note form is for the chapter-one pilot.
2. Keep the title spoiler-free. Identify the last book and chapter needed to discuss the idea. Summarize one finding in original prose and include the edition, page, chapter or a stable source. Say which facts remain uncertain. For an image provide a source, creator, date, rights and alt text.
3. Check any AI output against the source. State what was AI-assisted and what you checked. Submit the note yourself after review or use the pull request path below. An issue is public, so keep personal and private material out.
4. Another reader can compare the evidence, record a decision and add a credit. Keep reasonable disagreements visible. Atlas notes are suggestions until reviewed and merged by a maintainer.

## Make a pull request with your AI

Read [AGENTS.md](AGENTS.md) and [CREDITS.md](CREDITS.md). Fork the repository, clone your fork and create a topic branch such as `git switch -c atlas/add-port`. Never send an AI a GitHub token or let a draft write directly to this project’s default branch.

[content/atlas.json](content/atlas.json) is the single source for the globe, flat maps, chronology, search and one-scene exports. It contains series spoilers. For a new event, insert one object at the right point in the events array. This example illustrates the structure only. Supply your own verified reference and credit before submitting.

```json
{
  "id": "1-lock-waterway",
  "book": 1,
  "chapter": 1,
  "date": "September 1459",
  "place": "Damme",
  "note": "The lock brings the traffic on a busy waterway into close quarters.",
  "source": "contributor",
  "url": "https://example.org/replace-with-your-evidence",
  "credit": "Your public credit and source locator"
}
```

- IDs are permanent. Choose a unique lowercase slug. Keep existing IDs unchanged, even after insertion. Array order follows the reader chronology. Use one-based volume and chapter numbers. Use `"Epilogue"` for the undated closing scene of Gemini.
- Use an existing place key or add one to `places`, for example `{"lon":3.281,"lat":51.251,"also":"Alternative name","regional":true}`. Longitude comes first. Supply decimal degrees. Set `regional` for a broad or inferred location. Include evidence for the pin in the PR. Separate the date of an event from when its news arrived.
- Use a short, original note. Give a chapter and HTTPS source, explain uncertainties, and identify which dates are inferred. The first edition uses `compilation` for the collected timelines and `web` for their extensions. New records use `contributor`. For an alternative reading, explain the old and new interpretations in the PR so a reviewer can decide how best to preserve both.
- For a historical object, add an entry to `objects`. Give it a unique lowercase `id`, a `stop` linking it to an existing event ID, a `title`, a `date` including provenance, short original `text`, a `question` for visitors, the holding `collection` and a stable HTTPS `url`. Check the record against the museum or archive and test **Objects → Investigate with your AI**. The scene’s reading limit applies. For imagined scenes, begin with an issue and make clear what was invented.
- Run `node --test tests/*.test.js` on Node 22 or later. Preview from the repo root with `python3 -m http.server 8000` and visit http://localhost:8000/. Test the direct scene link, search, globe, map and the reading limit one book earlier. Use a keyboard and a narrow window.
- Inspect `git diff`, commit only the proposed files, push the branch to your fork and open a pull request against `eldrgeek/niccolo-world:main`. Include sources, rights, AI use, checks and limitations. GitHub Pages publishes the merged version. No account or token is needed to read the atlas.

## A first question at Damme

*Niccolò Rising*, chapter 1, gives us beer for the lock keeper. Compare [the rule on PDF page 24](https://www.vliz.be/imisdocs/publications/ocrd/242934.pdf#page=24) with [the editor’s explanation on printed page 79](https://www.vliz.be/imisdocs/publications/ocrd/242934.pdf#page=80). Both concern shipments of Bruges beer. What would establish the custom for other cargo in 1459? A second tariff, an account book or a competing translation would all help.

## Give another reader a way to check

- State one question or claim. Say whether it comes from the novel, historical evidence, your interpretation or an imagined scene.
- Give the place, period and source date separately. Cite author, title, edition, chapter or page and a stable link where available. Say what remains uncertain.
- Mark the last chapter someone must finish to read your note safely, or “No spoilers.” Issues are public. Keep titles safe for everyone and leave anything beyond chapter 1 out of the pilot.
- Use your own words. For original work, give your credit and permission terms. For other material, document the creator, source and license or link to it. Leave book scans and full passages out.
- Mention any AI help and what you checked yourself. A second reader checks the evidence and records their name, review date and decision. If readings differ, preserve both with their reasons.

## Ask your own AI

> Help me investigate one question for The World of Niccolò. Did a boat carrying a bath owe beer, too? Stay within chapter 1 of Niccolò Rising. Compare PDF pages 24 and 80 of https://www.vliz.be/imisdocs/publications/ocrd/242934.pdf and seek independent evidence for other cargo in 1459. Distinguish the rule from editorial commentary, a possible custom and the novel. Give exact citations and dates, flag inaccessible sources and leave gaps open. Draft a short note for me to verify before sharing. Do not post anything.

For changes to the site, read [AGENTS.md](AGENTS.md) and propose one focused pull request.
