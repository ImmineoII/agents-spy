<img src="public/logo.svg" width="88" alt="">

# Agents Spy

A local web page that shows what Claude Code is doing in all your projects, and lets you start, watch and answer
sessions from the browser. Each session and each agent it starts is a box on the project's board, with its model and effort, and for an agent its type.

## Start

    npm install
    npm start        # http://localhost:4747

Needs Linux or WSL with Node 20+, `tmux` and the `claude` CLI, already logged in. `git` is used for the Git panel.
Developed and tested on WSL only; macOS is untested.

Then press **Add project** and type or **Browse** to a folder, or open **Demo** at the bottom of the projects menu to look around first.
The demo is made up: it uses no tokens and touches no files.

## What it does

- **Board.** Every Claude session in the project's folder with its agents, live: state, current activity, time and tokens.
  Sessions started in another terminal appear too, with a dashed border: read along, copy them, or move them here.
- **YADS.** While a session builds features with `/yads:implements` of the YADS plugin, a card above it lists the batches of that
  run and the features in each, in three colours: waiting, ongoing and done. Click it for the name of each batch and feature, and click a feature for its description. It stays until the run is merged. It only reads the records YADS keeps in `.project/worktrees`.
  Right of **Status**, **Backlog: 4/7** says that runs have picked up 4 of the 7 features that are not merged yet, or that it is empty.
- **Status.** In a project that uses YADS, the **Status** button, left of the backlog counter, opens its milestones and features.
  **Milestones** draws the roadmap of `/yads:milestone` as a road with a stop for each one. The ring on a stop counts its items that are done, and the road is green as far as the work is. Click a stop for its items with their features, and what is left to reach it. An item is done once all its features are merged.
  **Features** lists them all by state: in progress, blocked, to do, drafts and done. Click one to read its spec and its result. It only reads.
- **Remote control.** A small phone on a session's card, and in its panel, shows that Claude Code's Remote Control is on for it.
- **Portraits.** Click the picture of a session or an agent to give it another look. Your browser remembers it.
- **Claude's terminal.** Click a session to open its real terminal in a panel over the board.
- **Chat.** **Show chat** replaces the terminal with a chat.
  Click an agent to read its own conversation, read only and drawn like Claude's terminal. It has no terminal of its own: **Show session terminal** opens the one it runs in.
  Permission questions become buttons, `/` lists the skills and commands, and buttons under the message change the mode,
  model and effort for that session only.
  Sessions from another terminal and the demo always open as a chat.
- **Terminal.** A shell in the project's folder, in the same panel. There is one per project, and it keeps running when you
  close the panel. Type `exit` or press **End terminal** to stop it.
- **Git.** The repository's branches, tags, commits and uncommitted changes as a graph. It only reads, never changes anything.
- **Files.** The folder tree of the project, looking like the explorer of VS Code: the icons of its Material Icon Theme extension,
  and the colours and letters of git for what changed. Sizes show when you point at a file.
  Click a file to read it with its code in colour, or to see what
  changed since the last commit. The icons on top make an empty file or folder. It does not change or delete files.
- **Restart.** The round arrow at the top restarts Agents Spy itself, for example after an update. Sessions keep running.
- **Skills.** The skills, MCP servers, plugins and agents Claude can use in the project, and which are off or need you to sign in.
  It only reads: servers are not started, and their keys and commands are not shown.
- **Notes.** Boxes you can write, edit and copy on the board. The flag marks one as urgent, in a colour from the theme.
- **Overview.** A box per project. Drag one to change the order, also in the projects menu and the strip.
  The button with four squares, left of **Add project**, brings you back here.
- **Project strip.** All your projects at a glance, with what needs an answer from you.
- **Sound.** One plays when a session needs an answer, another when it has finished and is idle, also with the page in the
  background. The bell in the header has twelve to listen to and choose from for each, or none. Browsers allow it only after a first click or key press on the page.
- **Header.** Load of the CPU, GPU (NVIDIA only) and memory, and how much of Claude's 5-hour and weekly limits is used.

## Themes

Choose one at the top right.

| Theme | Sessions and agents | Tokens build |
|---|---|---|
| Egypt (first choice in a new browser) | Pharaohs, a queen and a jackal over their slaves, with chains and a whip | Pyramids |
| Orchestra | Conductors and musicians, linked by staves with travelling notes | Concert halls |
| Hell's Kitchen | Head chefs and line cooks, linked by ticket rails with travelling orders | Dishes |
| Santa's Workshop | Santa, Mrs Claus, Father Christmas or a snowman, and the elves, linked by strings of lights that run towards whoever is at work | Toys |
| Corporate Inc | Middle managers with a megaphone and the interns, linked by an org chart that carries urgent emails and video meetings | Pointless monuments |
| Orio | Old space travel posters: four stars of Orion and the planets around them, linked by constellations with shooting stars | Discoveries, from rockets to a jar with a nebula |
| Muna the Mangaka | A manga studio on deadline: Muna and three other mangaka with their assistants, linked by ink lines that carry pages | Scenes from the pages, from a giant robot to a whale in the clouds |
| Crazy and cats | Tissam runs everything from the sofa: her cats do the work, linked by balls of yarn | What a cat has always wanted, from a cat tree to a bath with far too many bubbles |
| Neon Grid | A city made of light: an architect, a racer, a DJ or an arcade queen and their programs, linked by light bikes that leave a wall of light behind them | Buildings drawn in light, from an arcade to a gate to somewhere else |
| Bus Prime Noctis | The last bus of the night: Sasha at the wheel of three buses and a camper van, and small elf girls, linked by roads with little yellow buses on the way to whoever is at work | Stops of the night line, from a tree house to a sleeping dragon |
| Default | Plain boxes and lines | Nothing |

Every theme has 4 different sessions and 12 different agents. The sessions of a project, and the agents of a session, only look alike once all
of them are in use.

A click on the banner hides it. The arrow at the right above the board does that too, and brings it back.

In every theme but Default, the boss and the working agents make small talk in speech bubbles.

Every 50,000 tokens used in a project add one stone, note, ingredient or part, and 42 finish a building, dish or toy. The banner shows one for
every 10 finished, and at least four.

## Good to know

- **Sessions and terminals keep running** when you close the browser or restart Agents Spy, because they live in a private tmux server.
  Reach them without the browser with `tmux -L agents-spy attach`; stop them all with `tmux -L agents-spy kill-server`.
- **Watching costs no tokens.** Agents Spy never prompts Claude on its own: it reads the transcripts Claude Code already saves, and
  the small talk is prewritten. Messages you send from the page cost the same as in a terminal. Resuming or copying a long
  conversation can cost more, because Claude has to read its history again.
- **Your Claude settings are not changed.** Agents Spy passes its own hooks and status line when it starts a session.
- **Security.** The server listens on 127.0.0.1 only and rejects requests from other sites. It has no login and can run
  commands as you, so never expose it through a tunnel or proxy. The one exception is Tailscale, below.
- **Backup.** Projects and notes are in `data/agents-spy.json`.
- **Usage limits** cover your whole account, but only update when Claude replies in a session started from Agents Spy.
- **Token counts** are input, cache writes and output. What was reread from the cache is in the tooltip. A session's count
  covers its current conversation, so `/clear` starts again.
- **Long chats** show the latest 300 entries; searching loads up to 5,000.
- **After a Claude Code update** some things may break, because Agents Spy reads Claude's transcripts and its terminal screens,
  which are not a public interface. The terminal view keeps working.
- On WSL, CPU and memory are those of the Linux side.

## Settings

| Variable | Default | |
|---|---|---|
| `PORT` | `4747` | |
| `AGENTS_SPY_DATA` | `data/` | Folder for projects, notes and totals |
| `AGENTS_SPY_SOCKET` | `agents-spy` | Name of the tmux server |
| `AGENTS_SPY_TAILSCALE` | off | Address of this computer in Tailscale, see below |
| `AGENTS_SPY_TAILSCALE_USER` | off | Your login there, the only one let in |

## From your phone or another computer

With [Tailscale](https://tailscale.com), only your own devices can open Agents Spy, also away from home. Whoever gets in can run commands
as you, so protect that account and those devices well.

1. Install Tailscale on this computer and on the other device, with the same account. On WSL, install it on Windows, not in Linux.
2. On this computer, on WSL in a Windows terminal, run `tailscale serve --bg 4747`. It prints your address, `https://my-pc.tail1234.ts.net`.
   Never use `tailscale funnel`, which is open to the whole internet. Agents Spy refuses what comes through it.
3. Start Agents Spy with that address and your Tailscale login, then open the address on the other device:

       AGENTS_SPY_TAILSCALE=my-pc.tail1234.ts.net AGENTS_SPY_TAILSCALE_USER=you@example.com npm start

`tailscale serve reset` closes it again.

To work on the code, read [CLAUDE.md](CLAUDE.md).

## License

[MIT](LICENSE): use, change and share it freely, as long as the copyright notice stays.
