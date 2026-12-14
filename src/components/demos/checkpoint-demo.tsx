"use client"

import * as React from "react"

import {
  Checkpoint,
  CheckpointIcon,
  CheckpointLabel,
  CheckpointTrigger,
} from "@/components/ui/checkpoint"
import { Message, MessageContent } from "@/components/ui/message"

const INITIAL_TURNS = [
  {
    id: "1",
    role: "user" as const,
    text: "Split the AI components into a dedicated AI Elements sidebar group.",
  },
  {
    id: "2",
    role: "assistant" as const,
    text: "Done — moved the 7 Agent components into AI Elements and kept Code Block & Shimmer under Components.",
  },
]

const FOLLOWUP_TURNS = [
  {
    id: "3",
    role: "user" as const,
    text: "Now rewrite the whole layout with a custom grid engine.",
  },
  {
    id: "4",
    role: "assistant" as const,
    text: "Experimental grid refactor drafted. Click Restore on the checkpoint above to roll back cleanly.",
  },
]

export function CheckpointDemo() {
  const [hasFollowup, setHasFollowup] = React.useState(true)

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      {INITIAL_TURNS.map((turn) => (
        <Message key={turn.id} from={turn.role} disableMotion>
          <MessageContent>{turn.text}</MessageContent>
        </Message>
      ))}

      <Checkpoint>
        <CheckpointIcon />
        <CheckpointLabel>Checkpoint · Sidebar split verified</CheckpointLabel>
        <CheckpointTrigger
          onClick={() => setHasFollowup((prev) => !prev)}
          restoredLabel={hasFollowup ? "Restored" : "Replayed"}
        >
          {hasFollowup ? "Restore" : "Replay after"}
        </CheckpointTrigger>
      </Checkpoint>

      {hasFollowup
        ? FOLLOWUP_TURNS.map((turn) => (
            <Message key={turn.id} from={turn.role}>
              <MessageContent>{turn.text}</MessageContent>
            </Message>
          ))
        : null}
    </div>
  )
}
