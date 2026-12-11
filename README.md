# Velvet UI

Motion-crafted **shadcn/ui** components powered by **Base UI** (`@base-ui/react`), **Motion** (`motion/react`), and **Tailwind CSS v4**.

> Fluid, subtly elastic, and restrained — physical micro-interactions that bring shadcn/ui components to life without getting in the way.

## Development

```bash
pnpm dev                # Start Next.js Showcase & Motion Lab
pnpm build              # Build production app
pnpm registry:validate  # Validate shadcn source registry
pnpm registry:build     # Build registry items into public/r/*.json
```

## Architecture

- `src/lib/motion.ts` — Velvet spring presets (`micro`, `snappy`, `velvet`, `gentle`), side-aware overlay helpers, and `VelvetMotionProvider` (with mathematically exact slow-motion `timeScale` support).
- `src/components/ui/` — Animated Base UI shadcn components (single source of truth for both the Showcase app and the shadcn Registry).
- `registry.json` — Root shadcn Registry manifest including `src/lib/registry.json` and `src/components/ui/registry.json`.
