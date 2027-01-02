# Agents Spy

Local web server and page that run and show Claude Code sessions. Plain JavaScript: Node ESM server, no framework, no build step,
no test suite. See README.md for what it does.

## Commands

    npm start                    # http://localhost:4747
    node --check <file>          # syntax check, also for public/*.js

A second copy that leaves the user's projects and sessions alone:

    PORT=4801 AGENTS_SPY_DATA=$(mktemp -d) AGENTS_SPY_SOCKET=agents-spy-test npm start

- `public/` files are read on every request: refreshing the page is enough. Root `*.js` files need a restart.
- **A new file in `public/` must be added to `STATIC` in `server.js`**, and that needs a restart. Otherwise it is a 404.
- `npm start` runs `start.js`, which runs `server.js` and starts it again when the page's restart button asks for it.
- Restarting the server does not stop sessions. `tmux -L agents-spy kill-server` does: never run it, or stop a session, unless asked.

## Server

| File | |
|---|---|
| `start.js` | What `npm start` runs: keeps `server.js` running through a restart. A change here needs a new `npm start` |
| `server.js` | HTTP API, storage (`data/agents-spy.json`), tmux sessions, terminal sockets |
| `activity.js` | Finds running sessions (`claude agents --json`) and reads Claude's transcripts: chats, agents, activity, model and effort. Remote Control is on while Claude's `sessions/<pid>.json` has a `bridgeSessionId` |
| `yads.js` | The run of `/yads:implements` in a project: its batches and features, from the Markdown records YADS keeps in `.project/worktrees`, and which session does it, from the transcript. A run lasts until its records say merged or are cleaned up, not until its claim is released. Also counts the backlog: features picked up by a run, of all that are active. And the Status panel: milestones from `roadmap.md`, by the rules of YADS's `roadmap.sh`, except that an item is done once all its features are; every feature, and its spec. What is merged is read from the integration branch through `git.js`, because a run puts other commits in the main checkout. Only reads |
| `screen.js` | Reads Claude's terminal screen, to turn its questions and menus into buttons |
| `git.js` | Read-only git: graph, commit, changes, state of each file |
| `skills.js`, `tokens.js`, `stones.js`, `system.js` | Skills list, token counts, tokens per project for the banner, CPU/GPU/memory |
| `files.js` | The folder tree, one folder at a time, and what is in one file, never outside the project. Also makes empty files and folders; it must never replace, change or delete one |
| `icons.js` | Picks the icon of a file or folder with the rules of the Material Icon Theme extension for VS Code, and serves only those icons |
| `toolbox.js` | Skills, MCP servers, plugins and agents of a project. Must never send a server's command, address or keys to the page |
| `rename.js` | Brings over data and running sessions from the time the app was called Planner |
| `statusline.js` | Run by Claude Code, not by the server: saves usage limits, model and effort |

In tmux, a Claude session is `s-<id>` and a project's own terminal is `t-<project id>`. The latter is not stored: it exists while tmux has it.

Session state comes from hooks that write one word to `data/state/<session>`, combined with `claude agents`.

## Page (`public/`)

| File | |
|---|---|
| `app.js` | State, routes (`#/p/<project>/<session, git, files, skills, status or terminal>/<agent>`), board, strip, notes, panel, terminals, themes |
| `chat.js`, `controls.js`, `find.js`, `markdown.js` | The chat, its mode/model/effort buttons, search, Markdown to DOM |
| `git.js` | The Git panel |
| `files.js` | The Files panel, laid out like VS Code's explorer. Files, Git and Skills are on `--term`, the background of the terminal |
| `viewer.js` | The file shown in the Files panel, coloured by highlight.js, whose HTML is rebuilt as nodes |
| `toolbox.js` | The Skills panel |
| `status.js` | The Status panel: the milestones of YADS as a road, laid out for the width of the panel, and its features, in the three colours of a run |
| `demo.js` | The Demo project. It answers `/api` requests in the page, so nothing reaches the server |
| `egypt.js`, `whip.js` | Egypt: artwork, chains, whip and motion |
| `sound.js`, `tick.js` | The sounds when a session needs you or goes idle; a clock that also runs on time in a background tab |
| `logo.svg` | The logo, also the tab icon and in README.md |
| `banter.js` | Small talk in every illustrated theme: phrases and speech bubbles |
| `orchestra.js` | Orchestra: artwork, staves and motion |
| `kitchen.js`, `kitchen.css` | Hell's Kitchen: artwork, ticket rails, motion and look. Its class names start with `k-` |
| `santa.js`, `santa.css` | Santa's Workshop: artwork, strings of lights, motion and look. Its class names start with `sw-` |
| `corporate.js`, `corporate.css` | Corporate Inc: artwork, org chart, motion and look. Its class names start with `co-` |
| `orio.js`, `orio.css` | Orio: artwork, constellations, flares, motion and look. Its class names start with `or-` |
| `muna.js`, `muna-plans.js`, `muna.css` | Muna the Mangaka: artwork, traced outlines of its pictures, ink lines, motion and look. Its class names start with `mu-` |
| `cats.js`, `cats-plans.js`, `cats.css` | Crazy and cats: artwork, traced outlines of its pictures, yarn, motion and look. Its class names start with `cc-` |
| `neon.js`, `neon.css` | Neon Grid: artwork, light bikes, disc, motion and look. Its class names start with `ne-` |
| `bus.js`, `bus.css` | Bus Prime Noctis: artwork, roads, the bus that hops, motion and look. Its class names start with `bp-` |
| `style.css`, `egypt.css`, `orchestra.css` | Base and Default look; layout shared by illustrated themes plus Egypt; Orchestra |

- The page polls `/api/state` every 1.5 s and redraws the board, so nodes do not last. Anything that moves must take its position
  from the clock or from state kept outside the DOM, or it jumps at every redraw.
- Boxes are measured at rest: clear their `translate` first (see `drawWhips`, `drawStaves`, `drawRails`, `drawLights`, `drawChart`, `drawStars`, `drawInk`, `drawYarn`, `drawTracks`, `drawRoads`).

## Themes

An illustrated theme is an object like `egypt` or `orchestra` with `figure`, `mark`, `ornament`, `mini`, `scene`, `unit` and its
words. To add one: register it in `THEMES`, `ART` and `TERMINAL` in `app.js`, add its files to `STATIC` and `index.html`, set its
colours under `:root[data-theme=<name>]`, give it phrases in `SCRIPTS` in `banter.js`, draw its links in `decorate()`, and clear them when another theme is active.

Every illustrated theme must have all of this, at the standard of the others. `santa.js` and `kitchen.js` are the ones to follow:

1. **4 bosses** (the sessions): four different characters in one style, none of which can be mistaken for a worker.
   In Crazy and cats all four are Tissam, told apart by her skincare and her robe; in Bus Prime Noctis all four are Sasha, told apart by the vehicle: buses and a camper van, never a robot. He has `CHATTER` too, so he talks three to four times as much as other bosses.
2. **12 workers** (the agents), each different from the other eleven in every state, also at 42 px: hair, skin, clothes or hat, and a tool of
   their own. Separate drawings for working, finished and no recent activity. They face the boss.
3. **Status icons** for working, needs you and idle, each a thing from the theme and clear at 18 px.
4. **Links of its own** between boss and workers, not a recoloured line: something that travels or runs along them towards whoever is
   working, still and faded for the others. They follow boxes that move, and also work stacked on a phone.
5. **Movement with a character of its own** for both: the boss goes from worker to worker, and the workers move while they work.
   It stops on hover and focus, so that boxes can be clicked, and there is none with reduced motion or on a phone.
6. **Phrases** in five lists: the boss's orders, answers, shouts, the boss's replies to shouts, and goodbyes. About 36, 36, 28, 24
   and 34 of them, silly but kind, none used by another theme. Shouted goodbyes are all capitals. Bubbles get the theme's colours.
   A gesture that looks like shouting (the megaphone, the chef's hat) comes with a few words of its own: see `BLAST` and `SLAM`.
7. **A banner**: a scene with some life in it, and 20 things the tokens build, each with an outline that fits. Nothing busy behind the text
   at any width.
8. **A look**: light and dark colours, a display font (bundled, never from the web), terminal colours, an ornament in the header line,
   its own words for the count, the colour of an urgent note (`--urgent`, `--urgent-ink`),
   and those of a YADS run (`--waiting`, `--ongoing`, `--done` on `.build` and `#status`; a grey, a colour of the theme but never red, and a green that suits it): easy to tell apart, readable as small text, and not the colour of "needs you".
9. **Card frames**: the border of a card is a thing from the theme, not a line with an ornament next to it: one for sessions (a stage with
   its curtain), one for agents (a piano with its keys) and one for notes (sheet music). Recognisable at a glance, and simple. See below.
10. **Its place in the docs**: the tables here and in README.md.

Optional, but suggested: **a "sometimes" action**. Now and then the boss does something that is not the link, which is always there, but an
event of its own. It can be purely visual, like a conductor's baton that flies off and comes back. Aiming it at a worker, and words, are extras.

- Only sometimes: in Orio about half of the boss's visits. None with reduced motion or on a phone.
- If it is aimed at a worker, it lands on that box. If the worker finishes meanwhile, nothing is sent.
- If it comes with words before and an answer after, write them in pairs, so that the reply fits: about 24, none used by another theme.
  Leave about 2 s to read the first, and never start while either of the two is still talking. Orio is the one to follow: `FLARE` and
  `onFlare` in `banter.js`, `drift()` and `burst()` in `orio.js`.

| Theme | Its action |
|---|---|
| Egypt | The whip cracks at a worker |
| Hell's Kitchen | The chef throws his hat on the floor, with a shout |
| Corporate Inc | The megaphone, with a shout |
| Orio | A starburst at a planet, with words and an answer |
| Santa's Workshop | A snowball bursts on an elf's portrait and melts, without words |
| Orchestra | The baton slips away, spins over the players and comes back, without words |
| Muna the Mangaka | A drawn page is torn in half in front of the session, without words |
| Crazy and cats | Tissam swings a feather on a fishing rod at a cat, with words and an answer; or a cat pushes a jar of cream off the sofa, without words |
| Neon Grid | The boss throws a disc of light, which bounces off another card and hits a program, with words and an answer |
| Bus Prime Noctis | The bus hops and tosses a star out of its roof to an elf, with words and an answer |

- `figure(role, state, look)` draws boss 0 to 3 or worker 0 to 11. `cast()` in `app.js` hands out the numbers, so that the sessions of a
  project and the agents of a session only repeat once all have been used; a theme never picks by id itself. A click on a portrait gives the next number, which `chosen` keeps over all of this, in every theme. A theme with `lead: true`
  has a main character: boss 0 is the session on top when the page opens, as Muna and the blue night bus are. With `inOrder: true` the agents of
  every session start at worker 0: so Pepper, Leon and Micky are always there first. `{cat}` in a phrase becomes the name in `data-name` of the portrait. `person(look)` in `orchestra.js` gives the twelve shared people (hair,
  skin, glasses, beard): dress them for the theme. Characters that are not people, like the planets of Orio, are drawn from scratch: no faces there, a companion in orbit takes the place of the tool, and light shows the state. **Default follows the same rule**, with 4 session and 12 agent icons in `app.js`.
- Frames are CSS only: a `::after` on `.box.session`, `.box.agent` and `.box.note`, under the comment "frames" in each theme's stylesheet.
  Most are a 60 px SVG in a `border-image`, with 1 px of nothing around it, cut at 21 px: corners stay, and the 20 px in the middle of each
  side repeat. Without that 1 px, the outer edge shows as a faint line inside the card while it moves. There is no other
  border, so the state shows in the colour of the card (needs you), its icon and its word. Keep frames about 10 px wide, behind the
  text, still, and in colours that work on light and dark. The strip of a YADS run wears the session's frame too, on an empty `.box.session.frame`: it must also look right about 55 px high. Shapes such as a torn edge go in a mask on the `::after`, never on a session or
  agent itself, as that would cut off the glow of the open one. That glow is a `box-shadow`; a card with a shape needs it as a `drop-shadow`. Notes are always light, so in `light-dark()` they take the first
  colour. Default has frames too, in `style.css`: a bar in the colour of the state, a plain line and a folded corner.
- Portraits have no circle or background: they stand on the box itself, in light and dark, a little larger than their place in the row. So
  white must not vanish on a light page, nor black on a dark one: use `light-dark()` under `.bust`. What shows the box through is `var(--back)`.
  They stay clear of the frame, hats and tools included, with a few pixels in between.
- Use `[data-art]` for rules every illustrated theme shares, `[data-theme=<name>]` for one theme.
- **All stylesheets are always loaded, and class names are global.** Scope artwork rules, and check that a new class is not used
  elsewhere: `.panes` for a glass wall once faded the whole chat.
- `light-dark()` only takes colours. For opacity put the alpha in the colour (`#ffd98a4d`).
- `turn()` in `egypt.js` picks the design of a building, so that none is built while the same one still stands in the banner. It must
  follow the same last in, first out rule as `standing()`.
- Every illustrated theme has the same number of building designs: 20. A design fills its box to about 60% of its width in height, and
  its `plan` or `outline` follows its silhouette.
- Keep the demo showing every state, so that a theme can be judged there.

## Rules

- **Security.** The server can run commands as the user. Keep it on 127.0.0.1, also with Tailscale, whose Serve passes requests on from this computer and says who sends them; keep the `trusted()` Host/Origin/user check and the content
  security policy, validate ids and pass arguments as arrays, never through a shell string. Build DOM nodes; never put text from
  Claude or a repository in `innerHTML`.
- `git.js` must stay read-only, including `--no-optional-locks` and the options that stop a repository from running programs.
- Transcripts and screens are internal to Claude Code and change without notice. Read them defensively, and never write to them.
- Sessions with an `x-` id run in someone's own terminal: read only, unless the user moves them.
- `data/` is the user's data: never edit or delete it, and use a second copy (above) for tests that write.
- The old name, Planner, belongs in `rename.js` only: it brings over old data and sessions that still run. Test changes to names there with
  a session running, because the server forgets every session that tmux does not know.
- Text on the page is plain, short English in sentence case.

## Before calling a change done

Open the Demo project in a real browser and look at it: Egypt, Orchestra, the theme you changed and Default; light and dark; about 1500, 1000 and 390 px wide.
Check the console for errors, that nothing overflows sideways, and that motion stops with reduced motion. For boxes that move,
click with real mouse coordinates, because test tools wait for an element to stand still.
