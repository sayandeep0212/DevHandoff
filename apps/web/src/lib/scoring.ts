export type ScoreDisplayState =
  | { state: "scored"; value: number }
  | { state: "incomplete" }
  | { state: "not-scored" };

export function evaluateScoreDisplay(
  score: number | null,
  coverage: number,
  checkedCount: number
): ScoreDisplayState {
  if (checkedCount <= 0) {
    return { state: "not-scored" };
  }
  if (coverage < 70) {
    return { state: "incomplete" };
  }
  if (score === null) {
    return { state: "not-scored" };
  }
  return { state: "scored", value: Math.max(0, Math.min(100, Math.round(score))) };
}

export function formatScoreLabel(result: ScoreDisplayState): string {
  if (result.state === "incomplete") return "incomplete";
  if (result.state === "not-scored") return "not scored";
  return `${result.value}/100`;
}
