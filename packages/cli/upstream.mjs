// Load the exact registry helpers used by the pinned shadcn package.
import { createRequire } from "node:module"

export const dependency = createRequire(import.meta.resolve("shadcn"))
export const upstream = name => dependency("@shadcn/registry/internal/" + name)
