# Velvet CLI

Install [Velvet UI](https://velvet.shishishi.cc) components as editable source files.
Requires Node.js 20.19+ and a React 19 project with Tailwind CSS v4.

If you already have a working shadcn components.json, skip initialization.

```sh
pnpm dlx velvet-cli@latest init
pnpm dlx velvet-cli@latest add stack-trace code-block
```

Or use npm.

```sh
npx velvet-cli@latest init
npx velvet-cli@latest add stack-trace code-block
```

- `init` runs shadcn with Base UI and the Velvet preset by default.
- `add` opens a searchable multi-select. Space toggles a selection and Enter confirms.
- `add button dialog --dry-run` previews files and dependencies. Use `--diff` or `--view` for details.
- `add button -c apps/web` targets a workspace project.
- `list` shows the registry. Try `search motion` to filter it.

The CLI uses the Velvet registry directly. No registry configuration is required.
Run `velvet-cli add --help` for more options. Review diffs before using `--overwrite` on customized files.

## Restore local files

Run `velvet-cli restore --list` to see backup IDs and paths. Use `--from <id>` to select a specific batch. In a non-interactive shell the newest batch is selected by default. Pass component names or `--all`, then use `--diff` or `--dry-run` to preview without writing. Use `--yes` to confirm in scripts.

```sh
velvet-cli restore button --from <id> --diff
velvet-cli restore button --from <id> --yes
velvet-cli restore --all --from <id> --yes
```

A component name such as `button` matches `button.tsx` or `velvet-button.tsx`. If multiple paths match, specify the project-relative path, such as `packages/ui/src/components/ui/velvet-button.tsx`. Restoration saves the current versions of changed files in a new backup and recreates missing files. It only restores the selected source files. Dependencies, lockfiles and files outside the selection stay unchanged.

## Backup retention

Each successful backup keeps the five most recent batches per project or workspace, including backups created by restore. Older batches are deleted automatically after the new batch is saved. Copy any long-term snapshots outside `.velvet/backups/` before the next backup.

Run `velvet-cli restore --clean` to select batches and confirm permanent deletion. Use `--from <id>` for a single batch or `--all` for every backup. Add `--dry-run` to preview the selection without deleting anything. Scripts require an explicit selection and `--yes`. Cleanup leaves current source files unchanged.
