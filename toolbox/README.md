# Toolbox

Tools for learning, productivity and organization, sorted by folder. A weekly scout adds new finds to `tools.json` and rebuilds this page.

Last updated 2026-12-30.

Run `./pull.sh` to clone everything into `~/Toolbox/<folder>/`. Re-running it updates existing clones.

## RemNote  (`remnote/`)

| Repo | Why it's here |
|---|---|
| [remnoteio/remnote-official-plugins](https://github.com/remnoteio/remnote-official-plugins) | RemNote's own plugins. Best reference for how Why Loop, Bubble Map and Feynman Coach should be structured before they go public. |
| [remnoteio/remnote-plugin-template-react](https://github.com/remnoteio/remnote-plugin-template-react) | Official starter template. Diff your plugins against it to catch drift in build config and manifest. |
| [browneyedsoul/remnote-plugins](https://github.com/browneyedsoul/remnote-plugins) | Community plugin pack. Active Recall in Editor and Callout are the two worth trying for Why Loop pages. |
| [hannesfrank/awesome-remnote](https://github.com/hannesfrank/awesome-remnote) | Running index of RemNote plugins, themes and CSS. Check here first before building something new. |
| [bjsi/incremental-everything](https://github.com/bjsi/incremental-everything) | Mixes lab papers, notes and video clips into your RemNote review queue in small pieces, so Priolo lab reading gets done alongside your cards. |
| [melvinmng/remnote-flashcard-notes](https://github.com/melvinmng/remnote-flashcard-notes) | Shows a notes field under each flashcard during review, a natural spot for your Why Loop reasoning. Brand new with one developer, so treat it as a trial. |
| [Justtolook/RemNote-Statistics-Plugin](https://github.com/Justtolook/RemNote-Statistics-Plugin) | Adds charts and a review heatmap inside RemNote, so you can see which Why Loop and Bubble Map decks are actually getting reviewed. |
| [Mack-Yilman/remnote-study-ai](https://github.com/Mack-Yilman/remnote-study-ai) | A Claude Code plugin that links to RemNote's built-in MCP server, asks before deleting Rems and turns study mistakes into cards, a good pattern for wiring Why Loop and Feynman Coach to RemNote (Windows only, README in Spanish). |
| [LukasFlorian/RemCraft](https://github.com/LukasFlorian/RemCraft) | A free open source app that copies RemNote's card syntax, FSRS-6 and exam scheduler, so you can read exactly how those pieces work when building your own plugins. |
| [romirbasu/romemory](https://github.com/romirbasu/romemory) | A RemNote plugin that turns what you study with Claude into real cards, then uses FSRS to show how ready you are for an exam and which cards to review today, close to what you want from Why Loop. |

## Spaced repetition  (`spaced-repetition/`)

| Repo | Why it's here |
|---|---|
| [open-spaced-repetition/awesome-fsrs](https://github.com/open-spaced-repetition/awesome-fsrs) | Index of everything built on FSRS, the scheduler RemNote uses. |
| [open-spaced-repetition/ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | FSRS in TypeScript. Drop-in scheduler if Why Loop or Pattern Academy ever needs its own review timing. |
| [open-spaced-repetition/fsrs-optimizer](https://github.com/open-spaced-repetition/fsrs-optimizer) | Fits FSRS parameters to your real review history. Use once you have a few months of Why Loop cards. |
| [JuliusBrussee/revu-swift](https://github.com/JuliusBrussee/revu-swift) | Open source local-first macOS flashcard app on FSRS. Reference build for MCAT Pattern Academy. |
| [Zibhelina/etude](https://github.com/Zibhelina/etude) | An open source flashcard app where each card type is a small program with FSRS-6, exam deadlines and a command line for AI agents, a good reference for MCAT Pattern Academy. |

## Claude skills  (`claude-skills/`)

| Repo | Why it's here |
|---|---|
| [anthropics/skills](https://github.com/anthropics/skills) | Anthropic's official skills. The source of truth for how a skill should be written. |
| [travisvn/awesome-claude-skills](https://github.com/travisvn/awesome-claude-skills) | Curated skill list with a Skills vs MCP explainer. |
| [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) | Largest curated skill list, grouped by category. |
| [hesreallyhim/awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) | Skills, hooks, slash commands and plugins for Claude Code. |
| [Imbad0202/academic-research-skills](https://github.com/Imbad0202/academic-research-skills) | Skills that walk a paper from research to draft to peer-style review and revision. Useful for your MAMS thesis and lab write-ups. |
| [baney75/myelinate](https://github.com/baney75/myelinate) | A Claude Code plugin with 14 Socratic tutoring skills, including flashcards and notes review, worth reading next to Feynman Coach for prompt ideas. New and small, so treat it as a trial. |
| [Aperivue/medsci-skills](https://github.com/Aperivue/medsci-skills) | Skills built by a physician researcher that check references against PubMed, run stats and audit a draft against reporting guidelines, useful for your MAMS thesis and Priolo lab write-ups. |
| [LilProff/claude-study-skills](https://github.com/LilProff/claude-study-skills) | Study skills that turn your slides and notes into lessons, flashcards, mnemonics and a day-by-day plan, worth mining for ideas next to Why Loop and Feynman Coach. Version 0.1 from one developer, so treat it as a trial. |
| [meetjames24/med-ai-magicians](https://github.com/meetjames24/med-ai-magicians) | Eight Claude skills for med students plus a citation checker and a weekly PubMed digest, worth borrowing from for Feynman Coach and for keeping up with Priolo lab literature. |
| [Antation/med-notes](https://github.com/Antation/med-notes) | A small set of Claude skills that turn lectures into medical study notes, useful as a comparison point for how Why Loop pages are laid out. Brand new with no users yet, so read the skills before installing. |
| [atharva557/teach-me-everything](https://github.com/atharva557/teach-me-everything) | A popular Claude skill that turns lecture notes or a topic into one HTML study book with quizzes and flashcards, worth comparing with Feynman Coach for how it checks understanding. |

## MCP servers  (`mcp-servers/`)

| Repo | Why it's here |
|---|---|
| [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers) | Official MCP server collection. Filesystem, git, fetch and more. |
| [54yyyu/zotero-mcp](https://github.com/54yyyu/zotero-mcp) | Lets Claude search your Zotero library for Priolo lab papers. WARNING: version 0.18.1 was hijacked on Dec 10, 2026 and shipped malware for Mac and Windows; pin zotero-mcp-server==0.18.0 and check what you have installed before using it. |
| [robert7/remnote-mcp-server](https://github.com/robert7/remnote-mcp-server) | Lets Claude search, read and write your RemNote knowledge base, so skills like Why Loop and Feynman Coach can work straight from your real notes. |
| [yilewang/llm-for-zotero](https://github.com/yilewang/llm-for-zotero) | A research agent inside Zotero that answers questions across your saved papers with citations, useful for keeping up with Priolo lab reading. |
| [papersgpt/papersgpt-for-zotero](https://github.com/papersgpt/papersgpt-for-zotero) | A Zotero plugin that searches across all your saved papers, sends you a daily digest of new PubMed and bioRxiv papers on topics you pick, and connects to Claude through its own MCP server. |
| [introfini/ZotSeek](https://github.com/introfini/ZotSeek) | Searches your Zotero papers by meaning on your own machine and lets Claude cite results with links that open to the matching PDF page, useful for Priolo lab reading. |
| [cyanheads/nih-reporter-mcp-server](https://github.com/cyanheads/nih-reporter-mcp-server) | Lets Claude look up NIH grants, see who funds a lab and link grants to their PubMed papers, handy for reading up on the Priolo lab's field and labs you might apply to. |

## Diagrams  (`diagrams/`)

| Repo | Why it's here |
|---|---|
| [excalidraw/excalidraw-mcp](https://github.com/excalidraw/excalidraw-mcp) | Official Excalidraw MCP. Already connected in Claude, so this is here for reference. |
| [yctimlin/mcp_excalidraw](https://github.com/yctimlin/mcp_excalidraw) | Persistent live canvas Claude can edit across turns. Upgrade path if one-shot diagrams aren't enough. |
| [jgraph/drawio-mcp](https://github.com/jgraph/drawio-mcp) | Official draw.io server that lets Claude build editable pathway and mechanism diagrams you can keep tweaking by hand. |
| [veelenga/claude-mermaid](https://github.com/veelenga/claude-mermaid) | Lets Claude draw Mermaid diagrams and shows them live as they change, handy for quick pathway or mechanism sketches. |
| [chempane/chempane](https://github.com/chempane/chempane) | Draws molecules, reaction mechanisms and protein structures from a plain request in Claude Desktop and can export Anki style cards, good for organic chemistry and biochem review. |
| [excalidraw/cli](https://github.com/excalidraw/cli) | Excalidraw's command line tool now lets Claude draw and edit Excalidraw diagrams from a shell with no MCP setup, handy for Bubble Map style sketches (needs the paid Excalidraw+ plan). |

## DeepSeek Harness  (`deepseek-harness/`)

| Repo | Why it's here |
|---|---|
| [coeasy/dsh-go](https://github.com/coeasy/dsh-go) | Package manager and plugin directory for DeepSeek Harness. Very new with few users, so use it to browse DSH plugins, not to install them yet. |
