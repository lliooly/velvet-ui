import type { Metadata } from "next"
import { Studio } from "./studio"
import "./studio.css"

export const metadata: Metadata = { title: "Create · Velvet UI" }

export default function CreatePage() {
  return <Studio />
}
