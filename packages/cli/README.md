# Velvet CLI

Install [Velvet UI](https://velvet.shishishi.cc) as editable source files in a React 19 project with Tailwind CSS v4. Use Node.js 20.19 or later. See the [online CLI guide](https://velvet.shishishi.cc/docs/system/cli) and [release history](https://github.com/lliooly/velvet-ui/blob/main/CHANGELOG.md).

## Quick start

Run `pnpm dlx velvet-cli@latest` to open the interactive menu. With npm, use `npx velvet-cli@latest`.

You can also use `yarn dlx velvet-cli@latest` or `bunx velvet-cli@latest`. The examples below use the `velvet-cli` executable name after the initial setup commands.

In an empty directory, run `velvet-cli add button` to choose Next.js, Vite, TanStack Start, React Router or Astro and name your project. The CLI creates a new subdirectory with Base UI and the Velvet preset, then installs the requested components there, replacing matching starter files. You can also specify the template and name directly.

```sh
pnpm dlx velvet-cli@latest create --template vite --name my-app
```

New projects download one compressed template directly from https://velvet.shishishi.cc/templates/ without cloning a Git repository. Existing projects skip this download.

Single-app projects are the default. Pass `--monorepo` to `create`, `init` or interactive `add` when scaffolding a new workspace. For example, run `velvet-cli create --template next --name my-app --monorepo`.

At a monorepo root without `components.json`, run `velvet-cli add dialog` to choose a workspace. The picker lists workspaces with a framework configuration or `components.json`. Select an app to use its shared UI aliases. Cancel to exit without changes.

Use `velvet-cli add dialog -c apps/web` to target the app directly. In scripts, specify the workspace with `-c` or `--cwd`. Even with `--yes`, the CLI never guesses which workspace to use.

New projects include a minimal Velvet starter page in `app/velvet-example.tsx` or `src/velvet-example.tsx`. It uses Badge, Button, Card, Kbd and Separator. In a new monorepo the example lives under `apps/web`. Existing apps keep their own homepages.

In an existing app without `components.json`, the first `add` asks to initialize Base UI and select a preset. It resolves the selected components and their dependencies before writing files, then installs them together with the Velvet preset. Use `add --yes` to accept initialization in scripts. Previews (`--dry-run`, `--diff`, `--view`) require an initialized project and never start setup.

```sh
pnpm dlx velvet-cli@latest add button dialog
```

If your project already has a working shadcn configuration, skip initialization. No registry configuration is required.

```sh
pnpm dlx velvet-cli@latest add stack-trace code-block
npx velvet-cli@latest add button dialog
```

Run `add` without names to search and select components. Space toggles a selection, Enter confirms and Ctrl+C cancels. Component names match the Velvet registry. Both `button` and `@velvet/button` work.

## Upgrading an existing project

Projects that already use the Velvet source registry with shadcn can use Velvet CLI with their existing valid `components.json`. Inspect the project and review the new source before installing.

```sh
pnpm dlx velvet-cli@latest info
pnpm dlx velvet-cli@latest add button --diff
pnpm dlx velvet-cli@latest add button
```

Repeat the review for the components you want to update. For shared UI packages, select the app with `--cwd apps/web`. During installation, use the backup and conflict options to preserve custom changes. Commit installed source files and configuration to your project so the selected component revision can be reproduced.

If your project imports `velvet-kit/<name>` from npm, continue upgrading `velvet-kit` with your package manager. Source installs write editable files into your project and use its local import aliases.

## Velvet Create

Choose **Velvet**, **Slate**, **Bloom**, **Forest**, **Ember**, **Iris** or **Custom** during setup. The [Create workspace](https://velvet.shishishi.cc/create) previews the same settings and generates a command. Custom designs use a versioned Base62 code. Refreshing the workspace resets the design.

```sh
velvet-cli init --preset iris
velvet-cli add accordion --preset forest
velvet-cli init --preset slate --no-reinstall
```

Use `add --preset` on first setup only. Future installs read `.velvet/config.json` in the UI package. Commit this file alongside `components.json`. Run `init --preset` to switch designs. The CLI compares the previous baseline with your stylesheet and keeps customized values by default. An unmapped icon stays in its original library. Keep old packages unless you are sure no other code uses them.

A preset backup includes the stylesheet, existing configuration and affected component sources. Use `restore --all` to recover those files. Restore does not reinstall removed dependencies. Run `init --no-reinstall` after restoration if you explicitly removed packages. In a workspace backups live at the root.

## Initialization checks

When you run `init` again with an existing `components.json`, Velvet asks whether to reinstall existing UI components. Press Enter to keep them or choose Yes to list matching components and review conflicts with the usual backup options. Explicitly requested components are still included. In a workspace, Velvet checks the shared UI directory.

Use `--reinstall` or `--no-reinstall` to answer explicitly. Scripts, CI, `--yes`, `--silent` and `--defaults` skip the reinstall question and default to keeping existing components. Replacing an existing configuration in scripts still requires `--force`.

Before downloading components for an existing project, `init` and the first `add` check the framework, Tailwind CSS stylesheet and import aliases. New projects run these checks after the template is installed. A shared UI package uses the app's framework and keeps its own stylesheet and aliases.

If a check fails, follow the reported steps and retry. Velvet does not repair project settings. `--silent` hides progress while keeping errors visible. Neither `--yes` nor `--force` skips validation.

In configured projects, `add` and its previews use the resolved aliases, workspace and `--path` to check file destinations before conflict prompts or backups. Missing destination directories are allowed. Velvet checks the package manifest when dependencies are requested, the stylesheet for global styles or CSS variables, and the Tailwind v3 config for Tailwind config changes. A source-only component can install even if the stylesheet has moved.

## Commands

The examples below use the executable name. Replace `velvet-cli` with your preferred package runner as shown above.

| Command | Action |
| --- | --- |
| `velvet-cli init` | Initialize a project. Use `--help` for template, preset and workspace options. |
| `velvet-cli create --template next --name my-app --monorepo` | Scaffold a new workspace with the Next.js template. |
| `velvet-cli info --json` | Inspect the framework, dependencies, aliases, resolved paths, UI components and warnings offline. |
| `velvet-cli list --type ui` | Browse UI components. Other types are `hook` and `lib`. |
| `velvet-cli search code block` | Match all words in the name, title or description. |
| `velvet-cli view button --source` | Inspect registry files and dependencies without a project. |
| `velvet-cli add button -c apps/web` | Target one app in a workspace. |
| `velvet-cli add --all` | Install every item in the registry. Use `--dry-run` to review the plan. |
| `velvet-cli add button --dry-run` | Preview files, dependencies, dev dependencies and global styles without installing. |
| `velvet-cli add button --view` | Preview the source transformed for the target project. |
| `velvet-cli add button --diff button.tsx` | Compare a single file against the registry. |
| `velvet-cli add button --diff` | Review changes before reinstalling. |
| `velvet-cli restore` | Pick a backup, select files and review the diff before restoring. |
| `velvet-cli restore button dialog` | Restore specific components from one backup. |
| `velvet-cli restore --clean` | Select and delete local backup batches after confirmation. |
| `velvet-cli restore --all` | Restore all source files in one backup. |
| `velvet-cli add button --overwrite` | Replace existing files, including shared dependencies, without asking. |

`info` and `info --json` work offline. Use `-c apps/web` to inspect a workspace app and its shared UI directory. The report prefers the installed framework version and labels the fallback version from `package.json` as declared. JSON adds `framework`, `frameworkName`, `frameworkVersion`, `frameworkVersionSource`, `resolvedPaths` and `components` alongside the existing fields.

Component detection matches local filenames against the UI names bundled with this CLI version. It counts `button.tsx` and `velvet-button.tsx` once. A matching filename does not verify origin or content. Newer registry items may require an updated CLI to appear here.

Named installs and previews request items directly. The CLI loads the catalog for browsing, interactive selection, `--all` and spelling suggestions on missing items. Within each installer process, repeated reads of the same public Velvet component reuse a single response. CLI versions share the live registry.

## Terminal output

Velvet UI shows short component names in previews. The default `velvet` preset uses the site’s neutral theme, Lucide, Inter, Geist Mono and a 0.625rem radius. `components.json` retains `base-luma` for engine compatibility. Set `NO_COLOR=1` for plain text or use `--silent` with `init` and `add` to mute progress. JSON output and version numbers have no banner. Source, diffs and technical diagnostics retain original package names and URLs.

Run `velvet-cli add button dialog --diff` to browse changes or use `--view` for source. Type to filter paths, press Enter to inspect a file and Esc to finish. The picker returns after each file. To skip the picker, pass a path such as `--view button.tsx`. Exact paths take priority over partial matches.

When a component supplies global styles or CSS variables, the preview includes the configured stylesheet. The variable count includes all registry entries across modes, including existing values. Use `--diff globals.css` to see actual changes or `--view globals.css` to inspect the resulting stylesheet. Substitute your stylesheet's filename as needed.

In scripts and redirected output, `--diff` and `--view` show the first five files by default. Use a path to inspect any matching files or `--dry-run` to list the entire plan.

## Installation recovery

If an installation step fails, Velvet restores tracked files in reverse order. These include component source, `components.json`, global CSS, Tailwind configuration, package manifests, workspace settings and lockfiles. Velvet removes tracked files created by the failed installation. Temporary snapshots stay in memory and do not count toward the five saved backups.

Velvet reports any files it cannot restore, including edits detected after a completed step. Check those paths before retrying. Recovery covers errors caught by the CLI. It leaves `node_modules`, package caches and other install script effects in place. Run your package manager's install command to resync dependencies if needed.

For new projects, the initial package installation and Velvet setup recover separately. The generated project directory stays in place.

## Updating customized components

Velvet keeps your local formatting when the parsed code matches, including with `--overwrite`. Changes to indentation, quotes, semicolons or trailing commas alone need no prompt or backup. If parsing fails, Velvet uses the usual conflict rules.

When a local file differs, use **View diff** to compare it before deciding. Keep both preserves `button.tsx` and adds a separate module with prefixed exports.

```tsx
import { Button } from "@/components/ui/button"
import { VelvetButton } from "@/components/ui/velvet-button"
```

Components installed together import the Velvet copy. Keep the generated `@velvet-cli` comment so future previews and installs recognize the copy. If the alternate filename is already taken, Keep both is unavailable.

Run `add button` interactively to review each changed file. **Backup & replace** saves all selected files under `.velvet/backups/<timestamp>-<id>/` at the project or workspace root before replacing them. Each run preserves the original relative paths in a separate directory. A local ignore file keeps backups out of Git. Run `velvet-cli restore` to select a backup and review the changes. **Replace** skips the backup. **Skip** preserves that file and continues. **Cancel** stops the review before writing backups or installing files.

Review `add button --diff` before updating. The CLI does not merge local edits. Use `--overwrite` only to replace all affected files, including shared dependencies, without backups. The `--yes` flag alone does not force replacement.

## Restore local files

Run `velvet-cli restore --list` to see backup IDs and paths. Use `--from <id>` to select a specific batch. In a non-interactive shell the newest batch is selected by default. Pass component names or `--all`, then use `--diff` or `--dry-run` to preview without writing. Use `--yes` to confirm in scripts.

```sh
velvet-cli restore button --from <id> --diff
velvet-cli restore button --from <id> --yes
velvet-cli restore --all --from <id> --yes
```

A component name such as `button` matches `button.tsx` or `velvet-button.tsx`. If multiple paths match, specify the project-relative path, such as `packages/ui/src/components/ui/velvet-button.tsx`. Restoration saves the current versions of changed files in a new backup and recreates missing files. It only restores the selected files. Dependencies, lockfiles and files outside the selection stay unchanged.

## Backup retention

Each successful backup keeps the five most recent batches per project or workspace, including backups created by restore. Older batches are deleted automatically after the new batch is saved. Copy any long-term snapshots outside `.velvet/backups/` before the next backup.

Run `velvet-cli restore --clean` to select batches and confirm permanent deletion. Use `--from <id>` for a single batch or `--all` for every backup. Add `--dry-run` to preview the selection without deleting anything. Scripts require an explicit selection and `--yes`. Cleanup leaves current source files unchanged.

## Installer maintenance

The CLI uses [shadcn 4.24.1 and @shadcn/registry 0.3.1](https://github.com/shadcn-ui/ui/tree/b19754fa65a9b47d361d1c4c3d4167505fdaf41c/packages) in process. The adapted source is covered by [the upstream MIT license](./LICENSE-shadcn.md).

- `upstream.mjs` loads the pinned project's configuration, path resolution, transforms and dependency and CSS updaters. These internal APIs can change between releases.
- `engine.mjs` adapts the upstream registry resolver and component installation sequence. Velvet fetches components, presets and templates from velvet.shishishi.cc. The project package manager handles npm dependencies.
- `conflicts.mjs` uses the component transforms from the upstream file updater. Preview, review and installation share the resulting source. Installation recovery tracks source, configuration, styles, manifests and lockfiles. See Installation recovery above.
- `scaffold.mjs` adapts the workspace conversion and install flags from shadcn's `create-template.ts` for Velvet archives.

When upgrading shadcn, compare these modules with the matching upstream revision and run `node --test packages/cli/cli.test.mjs` from the repository root.

Velvet UI, `velvet-kit` and `velvet-cli` share their release version, which is managed by the repository's root `package.json`. Published CLI versions use the live registry, preset and template endpoints. Maintainers can follow the [release guide](https://github.com/lliooly/velvet-ui/blob/main/docs/releasing.md) for version synchronization and deployment verification.
