/**
 * March 2026 playoff slots — historical record.
 *
 * All six undecided spots have been filled by the March 2026 play-offs:
 *
 * - UEFA Path A (Group B): Bosnia & Herzegovina (beat Italy 4-1 on penalties after a 1-1 draw)
 * - UEFA Path B (Group F): Sweden (beat Poland 3-2)
 * - UEFA Path C (Group D): Türkiye (beat Kosovo 1-0)
 * - UEFA Path D (Group A): Czechia (beat Denmark on penalties after a 2-2 draw)
 * - Intercontinental Path 1 (Group K): DR Congo (beat Jamaica 1-0)
 * - Intercontinental Path 2 (Group I): Iraq
 *
 * `PLAYOFF_SLOTS` is intentionally empty — the manual-predict flow uses
 * it to know which group slots are still undecided. With the field now
 * set, the UI skips the "pick playoff winners" step.
 *
 * The {@link PlayoffSlot} type is exported so historical data can be
 * re-introduced if needed (e.g. for a "what if?" alternate-history view).
 */

export interface PlayoffSlot {
  id: string            // placeholder team id: 'POA', 'POB', etc.
  name: string          // display name: 'UEFA Playoff A'
  group: string         // which group the winner enters
  candidates: {
    id: string          // real team code
    name: string
    flag: string
  }[]
}

export const PLAYOFF_SLOTS: PlayoffSlot[] = []
