# skyskills

Browse and install skills for Pi, Claude Code, Codex, GitHub Copilot, Continue CLI, and Cursor. Each release bundles its skills, so the CLI
can install them without Git or a separate download.

Requires Node.js 22 or newer and npm.

## Quick start

Run the CLI with npm without installing it globally:

```sh
npx skyskills list
npx skyskills install react18-design-patterns
# Or install every bundled skill instead:
npx skyskills install --all
```

For repeated use, install the CLI with `npm install -g skyskills`.
Installing the CLI alone does not install any skills.

## Choose where to install

Pi is the default for installation. Use `--agent` on install and uninstall to select another
agent, a comma-separated list, or `all`. The separate flag `--all` selects
all bundled skills, not all agents.

| Agent ID | User (default) | Project (`--project`) |
| --- | --- | --- |
| pi | `~/.pi/agent/skills` | `.pi/skills` |
| claude | `~/.claude/skills` | `.claude/skills` |
| codex | `~/.agents/skills` | `.agents/skills` |
| copilot | `~/.copilot/skills` | `.github/skills` |
| continue | `~/.continue/skills` | `.continue/skills` |
| cursor | `~/.cursor/skills` | `.cursor/skills` |

Continue CLI uses `$CONTINUE_HOME/skills` if configured. IDE extension support
may differ. Some agents also scan shared directories, so select only the
destinations you need to avoid duplicate discovery.

```sh
skyskills agents
skyskills install react18-design-patterns --agent continue,copilot
skyskills install --all --agent all --project --dry-run
skyskills uninstall react18-design-patterns --agent continue,copilot
skyskills install --all --dir ~/.myagent/skills
```

Use `--dir` instead of `--agent` or `--project` to specify a custom skills
directory. Each skill gets its own subfolder. Repeat the same destination
options when replacing or uninstalling.

Installation defaults to the current user. Use `-p` or `--project` from the target project's root for installation or removal:

```sh
skyskills info react18-design-patterns
skyskills install --all --project --dry-run
skyskills install --all --project
```

Restart Pi or run `/reload`, then try:

```text
/skill:react18-design-patterns Review this component for unnecessary effects.
```

## Available skills

| Skill | Use it for |
| --- | --- |
| [non-designers-design](skills/non-designers-design/SKILL.md) | Design, redesign, and critique layouts using the four principles, color relationships, typography rules, and type contrasts from The Non-Designer's Design Book. |
| [react18-design-patterns](skills/react18-design-patterns/SKILL.md) | Build, refactor, and review React 18 + TypeScript apps, including hooks, routing, performance, accessibility, and testing. |

## Replace or remove a skill

```sh
skyskills install react18-design-patterns --force
skyskills uninstall react18-design-patterns
skyskills uninstall --all --dry-run
skyskills uninstall --all --agent continue -p
skyskills uninstall --all -g --yes
```

Uninstall searches all supported agents in both global and current-project
directories by default. Specify a skill name or `--all` (including managed
skills no longer bundled). Narrow the search with `--agent`, `-g/--global`
or `-p/--project`, or use `--dir` for a custom location.

Multiple installations require confirmation unless you pass `-y/--yes`.
A single match is removed immediately. Preview with `--dry-run`.
Confirmation and edit protection are independent: `--yes` does not override
local changes and `--force` does not bypass confirmation.

The CLI records each installation in a local `.skyskills.json` file.
It refuses to replace an existing installation or remove a changed one without
`--force`. **Back up local edits first:** force replaces or deletes the entire
managed skill folder, including added files. Unmanaged folders are left alone.

## Update installed skills

```sh
skyskills update
skyskills update -g
skyskills update react18-design-patterns --agent continue --both
skyskills update --agent all -p --dry-run
skyskills update --dir ~/.myagent/skills
```

Like uninstall, update defaults to all agents and both scopes
(`--both`). It checks for existing installation records in standard user and
current-project directories. It does not search other projects or keep a global
path list. For custom paths, pass `--dir` again.

Use `-g, --global` for the current user’s skills only (not system-wide),
or `-p` for the current project only. Use `--agent` to limit agents, or a skill
name to limit the bundled skills checked. Missing, unmanaged, and unchanged
copies are skipped. It reports conflicts, continues with other
skills, and exits nonzero if any conflict occurred. Back up local edits before
using `--force` to discard them.

Update uses the running CLI's bundled files, not a registry lookup. An older
CLI can therefore restore older content. Upgrading the CLI alone leaves skills
untouched. Use `npx skyskills@latest update`
to sync detected installations with the latest release.

## Development

From a checkout, run `npm ci`, then `node bin/skyskills.js list` or `npm test`.
See [CONTRIBUTING.md](CONTRIBUTING.md) for adding skills and testing the CLI.
Maintainers: see the [release guide](https://github.com/yihuan/skyskills/blob/main/RELEASING.md).

## License

[MIT](LICENSE).

## Credits

The React skill is an original summary and adaptation of ideas from
*React 18 Design Patterns and Best Practices*, fourth edition, by
Carlos Santana Roldán (Packt, 2023). It is not affiliated with or endorsed
by the author or publisher.
