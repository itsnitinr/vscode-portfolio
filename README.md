# vscode-portfolio
[![Open in Visual Studio Code](https://img.shields.io/static/v1?logo=visualstudiocode&label=&message=Open%20in%20Visual%20Studio%20Code&labelColor=2c2c32&color=007acc&logoColor=007acc)](https://vscode.dev/github/itsnitinr/vscode-portfolio)

A Visual Studio Code themed developer portfolio website built with Next.js and deployed on Vercel.

![vscode-portfolio banner](https://imgur.com/JXJ9mpO.gif)

## Features

The site behaves like a recent build of VS Code:

- **Workbench**: menu bar, command center, activity bar, resizable side bar and panel, tabs with context menus, breadcrumbs with symbols, a minimap and a status bar. Layout and sizes are remembered between visits.
- **Welcome page**: Start actions, recent projects and a "Tour the portfolio" walkthrough that ticks off steps as visitors explore.
- **Command palette**: go to file (`Ctrl+P`), run commands (`Ctrl+Shift+P`), go to symbol (`Ctrl+Shift+O`) and pick a theme with live preview (`K` then `T`).
- **Search view**: find text across every page, with match case and whole word options.
- **Panel**: Problems, Output and an interactive terminal with tab completion and history. Try `help`, `neofetch` or `theme dracula`.
- **Settings editor** (`Ctrl+,`): color theme, font size, minimap, breadcrumbs, smooth scrolling, reduced motion and terminal cursor, with a `settings.json` view.
- **Extensions view**: skills shown as installed extensions, each with its own page.
- **Notifications** and a notification center, zen mode, and a keyboard shortcut for almost everything.
- Open Graph card, sitemap, robots.txt, web manifest and JSON-LD generated from `portfolio.config.ts`.

### Themes

- [x] GitHub Dark (default)
- [x] GitHub Light
- [x] Dark Modern
- [x] Light Modern
- [x] One Dark Pro
- [x] Dracula
- [x] Monokai
- [x] Catppuccin Mocha
- [x] Ayu Dark
- [x] Ayu Mirage
- [x] Nord
- [x] Night Owl

For other features and themes suggestions, please open an issue.

### Keyboard shortcuts

On macOS, use `Cmd` in place of `Ctrl`. Two-key chords like `G` then `H` are plain key presses and are ignored while typing.

| Shortcut | Action |
| --- | --- |
| `Ctrl+Shift+P` | Show all commands |
| `Ctrl+P` | Go to file |
| `Ctrl+Shift+O` | Go to symbol on the page |
| `G` then `H` / `A` / `C` / `P` / `R` / `G` / `S` | Go to Home, About, Contact, Projects, Articles, GitHub, Settings |
| `Ctrl+Shift+E` / `Ctrl+Shift+F` / `Ctrl+Shift+X` | Explorer, Search, Extensions |
| `Ctrl+B` | Toggle side bar |
| `` Ctrl+` `` | Toggle terminal |
| `Ctrl+J` | Toggle panel |
| `Ctrl+Shift+M` / `Ctrl+Shift+U` | Problems, Output |
| `K` then `T` | Change color theme |
| `K` then `Z` | Zen mode (`Esc` to leave) |
| `Ctrl+,` | Settings |
| `Alt+W` / `Alt+Shift+T` | Close editor, reopen closed editor |

## Environment Variables

All variables are optional. Copy `.env.example` to `.env.local` inside the project directory and fill in the values you need:

- `DEV_TO_API_KEY`: your dev.to API key. With it, the Articles page shows view counts; without it, articles come from the public dev.to feed for the `devto` handle in `portfolio.config.ts`.
- `GITHUB_API_KEY`: optional GitHub token. When set, GitHub API requests are authenticated, which raises the rate limit above 60 requests per hour.
- `NEXT_PUBLIC_GITHUB_USERNAME`: the GitHub username shown on the GitHub page. Defaults to the `github` handle in `portfolio.config.ts`.

## Running Development Server

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Other scripts: `bun run lint`, `bun run typecheck`, `bun run test` and `bun run build`.

## Making It Your Own

Your personal details live in `portfolio.config.ts` at the project root. Edit it to change:

- `profile`: your name, role, location, bio, site URL and SEO metadata.
- `socials`: the links shown on the Contact page and in the terminal's `contact` command.
- `experience` and `writing`: sections of the About page.
- `extensions`: your skills, shown as installed extensions in the Extensions view (Ctrl+Shift+X), each with its own detail page. The About page's skills section and the terminal's `skills` command are generated from this list.
- `projects`: the cards on the Projects page.
- `routes`: the pages of the site. Each route sets its icon and, optionally, where it sits in the activity bar, its `G <key>` keyboard shortcut, and the file name and icon it shows in the explorer and tabs bar.

To add a page, create `app/<route>/page.tsx` and add an entry to `routes`. The explorer, tabs, activity bar, command palette and terminal pick it up automatically.

Themes live in `styles/themes.css`: each theme sets a handful of base colors and syntax colors, and the rest of the UI derives from them. To add one, copy an existing block, change its colors and register it in `lib/themes.ts`.

All VS Code related components can be found in the `components` folder, and the stores behind them (tabs, layout, settings, notifications) in `lib`.

## Next.js Resources

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/)

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
