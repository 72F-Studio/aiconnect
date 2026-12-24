// What happened to a tool call, recorded in its activity as the chat learns it, so the interface reads it there and not
// in the words the model reads. A call that started and whose result never came may have acted on the site, as an
// order placed whose answer was lost: its outcome is `unknown`, which is no failure.

import { isToolError } from '@tensorpass/aiconnect';
import { INTERRUPTED_RESULT } from './interruptedCalls.ts';
import type { ChatTurn, ToolActivity } from './useAiChat.ts';

// `notRun` is a call the visitor declined, left to expire or stopped at its card, or that the Auto classifier blocked.
export type ToolOutcome = 'running' | 'done' | 'failed' | 'notRun' | 'unknown';

// The outcome of a call whose result came back. McpToolSource gives the interrupted result to a call its server left
// without an answer.
export function outcomeOfResult(result: string): ToolOutcome {
  if (result === INTERRUPTED_RESULT) {
    return 'unknown';
  }
  return isToolError(result) ? 'failed' : 'done';
}

// The activity of a call whose run ended before its result came: one that started may have acted, and one whose card
// still waited never ran.
export function withoutResult(activity: ToolActivity): ToolActivity {
  if (activity.outcome === 'running') {
    return { ...activity, outcome: 'unknown' };
  }
  return activity.approval?.status === 'pending' ? { ...activity, outcome: 'notRun' } : activity;
}

// A kept turn as the next page reads it back, its page gone while a call ran.
export function withLostOutcomes(turn: ChatTurn): ChatTurn {
  return turn.tools.some(({ outcome }) => outcome === 'running')
    ? { ...turn, tools: turn.tools.map(withoutResult) }
    : turn;
}
