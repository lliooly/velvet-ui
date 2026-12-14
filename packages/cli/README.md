# Velvet CLI

Install [Velvet UI](https://velvet.shishishi.cc) components as editable source files.
Requires Node.js 20.19+ and a React 19 project with Tailwind CSS v4.

If you already have a working shadcn components.json, skip initialization.

```sh
pnpm dlx velvet-cli@latest init
pnpm dlx velvet-cli@latest add trace code-block
```

Or use npm.

```sh
npx velvet-cli@latest init
npx velvet-cli@latest add trace code-block
```

- `init` runs shadcn with Base UI and the Luma preset by default.
- `add` opens a searchable multi-select. Space toggles a selection and Enter confirms.
- `add button dialog --dry-run` previews files and dependencies. Use `--diff` or `--view` for details.
- `add button -c apps/web` targets a workspace project.
- `list` shows the registry. Try `search motion` to filter it.
- `trace` is an alias for `stack-trace`. Both install `stack-trace.tsx`.

The CLI uses the Velvet registry directly. No registry configuration is required.
Run `velvet-cli add --help` for more options. Review diffs before using `--overwrite` on customized files.
