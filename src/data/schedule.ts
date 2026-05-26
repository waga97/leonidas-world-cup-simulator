/**
 * Complete match schedule for the 2026 FIFA World Cup simulator.
 *
 * 104 matches total:
 * - Group stage:   matches  1-72  (12 groups x 6 matches, Jun 11-27)
 * - Round of 32:   matches 73-88  (Jun 28-30)
 * - Round of 16:   matches 89-96  (Jul 3-4)
 * - Quarterfinals: matches 97-100 (Jul 8-9)
 * - Semifinals:    matches 101-102 (Jul 14-15)
 * - Third place:   match   103    (Jul 18)
 * - Final:         match   104    (Jul 19)
 *
 * All times are in UTC (ISO 8601). Group matches use 15:00, 18:00,
 * and 21:00 UTC kickoffs. Knockout matches use 18:00 and 21:00 UTC.
 */

import type { Match, MatchStage, GroupId } from '@/types'

export const MATCHES: Match[] = [
  // ════════════════════════════════════════════════════════════════
  //  GROUP STAGE — Matchday 1 (Jun 11-14)
  // ════════════════════════════════════════════════════════════════

  // ── Group A — Matchday 1 ─────────────────────────────────────
  { id: 1, stage: 'group', group: 'A', homeTeam: 'MEX', awayTeam: 'RSA', venueId: 'mexico_city', dateTimeUTC: '2026-06-11T21:00:00Z' },
  { id: 2, stage: 'group', group: 'A', homeTeam: 'KOR', awayTeam: 'CZE', venueId: 'houston', dateTimeUTC: '2026-06-11T18:00:00Z' },

  // ── Group B — Matchday 1 ─────────────────────────────────────
  { id: 3, stage: 'group', group: 'B', homeTeam: 'CAN', awayTeam: 'SUI', venueId: 'vancouver', dateTimeUTC: '2026-06-12T18:00:00Z' },
  { id: 4, stage: 'group', group: 'B', homeTeam: 'QAT', awayTeam: 'BIH', venueId: 'toronto', dateTimeUTC: '2026-06-12T21:00:00Z' },

  // ── Group C — Matchday 1 ─────────────────────────────────────
  { id: 5, stage: 'group', group: 'C', homeTeam: 'BRA', awayTeam: 'MAR', venueId: 'los_angeles', dateTimeUTC: '2026-06-12T15:00:00Z' },
  { id: 6, stage: 'group', group: 'C', homeTeam: 'SCO', awayTeam: 'HAI', venueId: 'philadelphia', dateTimeUTC: '2026-06-12T18:00:00Z' },

  // ── Group D — Matchday 1 ─────────────────────────────────────
  { id: 7, stage: 'group', group: 'D', homeTeam: 'USA', awayTeam: 'PAR', venueId: 'dallas', dateTimeUTC: '2026-06-13T21:00:00Z' },
  { id: 8, stage: 'group', group: 'D', homeTeam: 'AUS', awayTeam: 'TUR', venueId: 'seattle', dateTimeUTC: '2026-06-13T18:00:00Z' },

  // ── Group E — Matchday 1 ─────────────────────────────────────
  { id: 9, stage: 'group', group: 'E', homeTeam: 'GER', awayTeam: 'CIV', venueId: 'atlanta', dateTimeUTC: '2026-06-13T15:00:00Z' },
  { id: 10, stage: 'group', group: 'E', homeTeam: 'ECU', awayTeam: 'CUW', venueId: 'miami', dateTimeUTC: '2026-06-13T18:00:00Z' },

  // ── Group F — Matchday 1 ─────────────────────────────────────
  { id: 11, stage: 'group', group: 'F', homeTeam: 'NED', awayTeam: 'JPN', venueId: 'new_york', dateTimeUTC: '2026-06-14T18:00:00Z' },
  { id: 12, stage: 'group', group: 'F', homeTeam: 'TUN', awayTeam: 'SWE', venueId: 'boston', dateTimeUTC: '2026-06-14T21:00:00Z' },

  // ── Group G — Matchday 1 ─────────────────────────────────────
  { id: 13, stage: 'group', group: 'G', homeTeam: 'BEL', awayTeam: 'EGY', venueId: 'kansas_city', dateTimeUTC: '2026-06-14T15:00:00Z' },
  { id: 14, stage: 'group', group: 'G', homeTeam: 'IRN', awayTeam: 'NZL', venueId: 'guadalajara', dateTimeUTC: '2026-06-14T18:00:00Z' },

  // ── Group H — Matchday 1 ─────────────────────────────────────
  { id: 15, stage: 'group', group: 'H', homeTeam: 'ESP', awayTeam: 'CPV', venueId: 'miami', dateTimeUTC: '2026-06-15T18:00:00Z' },
  { id: 16, stage: 'group', group: 'H', homeTeam: 'KSA', awayTeam: 'URU', venueId: 'monterrey', dateTimeUTC: '2026-06-15T21:00:00Z' },

  // ── Group I — Matchday 1 ─────────────────────────────────────
  { id: 17, stage: 'group', group: 'I', homeTeam: 'FRA', awayTeam: 'SEN', venueId: 'new_york', dateTimeUTC: '2026-06-15T15:00:00Z' },
  { id: 18, stage: 'group', group: 'I', homeTeam: 'NOR', awayTeam: 'IRQ', venueId: 'boston', dateTimeUTC: '2026-06-15T18:00:00Z' },

  // ── Group J — Matchday 1 ─────────────────────────────────────
  { id: 19, stage: 'group', group: 'J', homeTeam: 'ARG', awayTeam: 'ALG', venueId: 'houston', dateTimeUTC: '2026-06-16T21:00:00Z' },
  { id: 20, stage: 'group', group: 'J', homeTeam: 'AUT', awayTeam: 'JOR', venueId: 'philadelphia', dateTimeUTC: '2026-06-16T18:00:00Z' },

  // ── Group K — Matchday 1 ─────────────────────────────────────
  { id: 21, stage: 'group', group: 'K', homeTeam: 'POR', awayTeam: 'COL', venueId: 'dallas', dateTimeUTC: '2026-06-16T15:00:00Z' },
  { id: 22, stage: 'group', group: 'K', homeTeam: 'UZB', awayTeam: 'COD', venueId: 'guadalajara', dateTimeUTC: '2026-06-16T18:00:00Z' },

  // ── Group L — Matchday 1 ─────────────────────────────────────
  { id: 23, stage: 'group', group: 'L', homeTeam: 'ENG', awayTeam: 'CRO', venueId: 'atlanta', dateTimeUTC: '2026-06-17T18:00:00Z' },
  { id: 24, stage: 'group', group: 'L', homeTeam: 'GHA', awayTeam: 'PAN', venueId: 'seattle', dateTimeUTC: '2026-06-17T21:00:00Z' },

  // ════════════════════════════════════════════════════════════════
  //  GROUP STAGE — Matchday 2 (Jun 17-22)
  // ════════════════════════════════════════════════════════════════

  // ── Group A — Matchday 2 ─────────────────────────────────────
  { id: 25, stage: 'group', group: 'A', homeTeam: 'MEX', awayTeam: 'KOR', venueId: 'mexico_city', dateTimeUTC: '2026-06-17T15:00:00Z' },
  { id: 26, stage: 'group', group: 'A', homeTeam: 'RSA', awayTeam: 'CZE', venueId: 'san_francisco', dateTimeUTC: '2026-06-17T18:00:00Z' },

  // ── Group B — Matchday 2 ─────────────────────────────────────
  { id: 27, stage: 'group', group: 'B', homeTeam: 'SUI', awayTeam: 'QAT', venueId: 'toronto', dateTimeUTC: '2026-06-18T18:00:00Z' },
  { id: 28, stage: 'group', group: 'B', homeTeam: 'CAN', awayTeam: 'BIH', venueId: 'vancouver', dateTimeUTC: '2026-06-18T21:00:00Z' },

  // ── Group C — Matchday 2 ─────────────────────────────────────
  { id: 29, stage: 'group', group: 'C', homeTeam: 'BRA', awayTeam: 'SCO', venueId: 'los_angeles', dateTimeUTC: '2026-06-18T15:00:00Z' },
  { id: 30, stage: 'group', group: 'C', homeTeam: 'MAR', awayTeam: 'HAI', venueId: 'monterrey', dateTimeUTC: '2026-06-18T18:00:00Z' },

  // ── Group D — Matchday 2 ─────────────────────────────────────
  { id: 31, stage: 'group', group: 'D', homeTeam: 'USA', awayTeam: 'AUS', venueId: 'dallas', dateTimeUTC: '2026-06-19T21:00:00Z' },
  { id: 32, stage: 'group', group: 'D', homeTeam: 'PAR', awayTeam: 'TUR', venueId: 'houston', dateTimeUTC: '2026-06-19T18:00:00Z' },

  // ── Group E — Matchday 2 ─────────────────────────────────────
  { id: 33, stage: 'group', group: 'E', homeTeam: 'GER', awayTeam: 'ECU', venueId: 'atlanta', dateTimeUTC: '2026-06-19T15:00:00Z' },
  { id: 34, stage: 'group', group: 'E', homeTeam: 'CIV', awayTeam: 'CUW', venueId: 'miami', dateTimeUTC: '2026-06-19T18:00:00Z' },

  // ── Group F — Matchday 2 ─────────────────────────────────────
  { id: 35, stage: 'group', group: 'F', homeTeam: 'NED', awayTeam: 'TUN', venueId: 'new_york', dateTimeUTC: '2026-06-20T18:00:00Z' },
  { id: 36, stage: 'group', group: 'F', homeTeam: 'JPN', awayTeam: 'SWE', venueId: 'kansas_city', dateTimeUTC: '2026-06-20T21:00:00Z' },

  // ── Group G — Matchday 2 ─────────────────────────────────────
  { id: 37, stage: 'group', group: 'G', homeTeam: 'BEL', awayTeam: 'IRN', venueId: 'philadelphia', dateTimeUTC: '2026-06-20T15:00:00Z' },
  { id: 38, stage: 'group', group: 'G', homeTeam: 'EGY', awayTeam: 'NZL', venueId: 'guadalajara', dateTimeUTC: '2026-06-20T18:00:00Z' },

  // ── Group H — Matchday 2 ─────────────────────────────────────
  { id: 39, stage: 'group', group: 'H', homeTeam: 'ESP', awayTeam: 'KSA', venueId: 'miami', dateTimeUTC: '2026-06-21T18:00:00Z' },
  { id: 40, stage: 'group', group: 'H', homeTeam: 'CPV', awayTeam: 'URU', venueId: 'san_francisco', dateTimeUTC: '2026-06-21T21:00:00Z' },

  // ── Group I — Matchday 2 ─────────────────────────────────────
  { id: 41, stage: 'group', group: 'I', homeTeam: 'FRA', awayTeam: 'NOR', venueId: 'new_york', dateTimeUTC: '2026-06-21T15:00:00Z' },
  { id: 42, stage: 'group', group: 'I', homeTeam: 'SEN', awayTeam: 'IRQ', venueId: 'boston', dateTimeUTC: '2026-06-21T18:00:00Z' },

  // ── Group J — Matchday 2 ─────────────────────────────────────
  { id: 43, stage: 'group', group: 'J', homeTeam: 'ARG', awayTeam: 'AUT', venueId: 'houston', dateTimeUTC: '2026-06-22T21:00:00Z' },
  { id: 44, stage: 'group', group: 'J', homeTeam: 'ALG', awayTeam: 'JOR', venueId: 'seattle', dateTimeUTC: '2026-06-22T18:00:00Z' },

  // ── Group K — Matchday 2 ─────────────────────────────────────
  { id: 45, stage: 'group', group: 'K', homeTeam: 'POR', awayTeam: 'UZB', venueId: 'dallas', dateTimeUTC: '2026-06-22T15:00:00Z' },
  { id: 46, stage: 'group', group: 'K', homeTeam: 'COL', awayTeam: 'COD', venueId: 'monterrey', dateTimeUTC: '2026-06-22T18:00:00Z' },

  // ── Group L — Matchday 2 ─────────────────────────────────────
  { id: 47, stage: 'group', group: 'L', homeTeam: 'ENG', awayTeam: 'GHA', venueId: 'atlanta', dateTimeUTC: '2026-06-23T18:00:00Z' },
  { id: 48, stage: 'group', group: 'L', homeTeam: 'CRO', awayTeam: 'PAN', venueId: 'toronto', dateTimeUTC: '2026-06-23T21:00:00Z' },

  // ════════════════════════════════════════════════════════════════
  //  GROUP STAGE — Matchday 3 (Jun 23-27, simultaneous kickoffs)
  // ════════════════════════════════════════════════════════════════

  // ── Group A — Matchday 3 (simultaneous) ──────────────────────
  { id: 49, stage: 'group', group: 'A', homeTeam: 'RSA', awayTeam: 'KOR', venueId: 'guadalajara', dateTimeUTC: '2026-06-23T21:00:00Z' },
  { id: 50, stage: 'group', group: 'A', homeTeam: 'CZE', awayTeam: 'MEX', venueId: 'mexico_city', dateTimeUTC: '2026-06-23T21:00:00Z' },

  // ── Group B — Matchday 3 (simultaneous) ──────────────────────
  { id: 51, stage: 'group', group: 'B', homeTeam: 'BIH', awayTeam: 'SUI', venueId: 'toronto', dateTimeUTC: '2026-06-24T18:00:00Z' },
  { id: 52, stage: 'group', group: 'B', homeTeam: 'QAT', awayTeam: 'CAN', venueId: 'vancouver', dateTimeUTC: '2026-06-24T18:00:00Z' },

  // ── Group C — Matchday 3 (simultaneous) ──────────────────────
  { id: 53, stage: 'group', group: 'C', homeTeam: 'HAI', awayTeam: 'BRA', venueId: 'los_angeles', dateTimeUTC: '2026-06-24T21:00:00Z' },
  { id: 54, stage: 'group', group: 'C', homeTeam: 'MAR', awayTeam: 'SCO', venueId: 'philadelphia', dateTimeUTC: '2026-06-24T21:00:00Z' },

  // ── Group D — Matchday 3 (simultaneous) ──────────────────────
  { id: 55, stage: 'group', group: 'D', homeTeam: 'TUR', awayTeam: 'USA', venueId: 'dallas', dateTimeUTC: '2026-06-25T18:00:00Z' },
  { id: 56, stage: 'group', group: 'D', homeTeam: 'AUS', awayTeam: 'PAR', venueId: 'houston', dateTimeUTC: '2026-06-25T18:00:00Z' },

  // ── Group E — Matchday 3 (simultaneous) ──────────────────────
  { id: 57, stage: 'group', group: 'E', homeTeam: 'CUW', awayTeam: 'GER', venueId: 'atlanta', dateTimeUTC: '2026-06-25T21:00:00Z' },
  { id: 58, stage: 'group', group: 'E', homeTeam: 'ECU', awayTeam: 'CIV', venueId: 'miami', dateTimeUTC: '2026-06-25T21:00:00Z' },

  // ── Group F — Matchday 3 (simultaneous) ──────────────────────
  { id: 59, stage: 'group', group: 'F', homeTeam: 'SWE', awayTeam: 'NED', venueId: 'new_york', dateTimeUTC: '2026-06-26T18:00:00Z' },
  { id: 60, stage: 'group', group: 'F', homeTeam: 'TUN', awayTeam: 'JPN', venueId: 'kansas_city', dateTimeUTC: '2026-06-26T18:00:00Z' },

  // ── Group G — Matchday 3 (simultaneous) ──────────────────────
  { id: 61, stage: 'group', group: 'G', homeTeam: 'NZL', awayTeam: 'BEL', venueId: 'philadelphia', dateTimeUTC: '2026-06-26T21:00:00Z' },
  { id: 62, stage: 'group', group: 'G', homeTeam: 'IRN', awayTeam: 'EGY', venueId: 'guadalajara', dateTimeUTC: '2026-06-26T21:00:00Z' },

  // ── Group H — Matchday 3 (simultaneous) ──────────────────────
  { id: 63, stage: 'group', group: 'H', homeTeam: 'URU', awayTeam: 'ESP', venueId: 'miami', dateTimeUTC: '2026-06-27T18:00:00Z' },
  { id: 64, stage: 'group', group: 'H', homeTeam: 'CPV', awayTeam: 'KSA', venueId: 'monterrey', dateTimeUTC: '2026-06-27T18:00:00Z' },

  // ── Group I — Matchday 3 (simultaneous) ──────────────────────
  { id: 65, stage: 'group', group: 'I', homeTeam: 'IRQ', awayTeam: 'FRA', venueId: 'new_york', dateTimeUTC: '2026-06-27T21:00:00Z' },
  { id: 66, stage: 'group', group: 'I', homeTeam: 'NOR', awayTeam: 'SEN', venueId: 'boston', dateTimeUTC: '2026-06-27T21:00:00Z' },

  // ── Group J — Matchday 3 (simultaneous) ──────────────────────
  { id: 67, stage: 'group', group: 'J', homeTeam: 'JOR', awayTeam: 'ARG', venueId: 'houston', dateTimeUTC: '2026-06-27T15:00:00Z' },
  { id: 68, stage: 'group', group: 'J', homeTeam: 'AUT', awayTeam: 'ALG', venueId: 'seattle', dateTimeUTC: '2026-06-27T15:00:00Z' },

  // ── Group K — Matchday 3 (simultaneous) ──────────────────────
  { id: 69, stage: 'group', group: 'K', homeTeam: 'COD', awayTeam: 'POR', venueId: 'dallas', dateTimeUTC: '2026-06-27T18:00:00Z' },
  { id: 70, stage: 'group', group: 'K', homeTeam: 'UZB', awayTeam: 'COL', venueId: 'san_francisco', dateTimeUTC: '2026-06-27T18:00:00Z' },

  // ── Group L — Matchday 3 (simultaneous) ──────────────────────
  { id: 71, stage: 'group', group: 'L', homeTeam: 'PAN', awayTeam: 'ENG', venueId: 'atlanta', dateTimeUTC: '2026-06-27T21:00:00Z' },
  { id: 72, stage: 'group', group: 'L', homeTeam: 'GHA', awayTeam: 'CRO', venueId: 'toronto', dateTimeUTC: '2026-06-27T21:00:00Z' },

  // ════════════════════════════════════════════════════════════════
  //  ROUND OF 32 — Jun 28-30
  //
  //  Left side of bracket:  M73-M80
  //  Right side of bracket: M81-M88
  // ════════════════════════════════════════════════════════════════

  // ── Left Side ────────────────────────────────────────────────
  {
    id: 73,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'A', position: 2 },
    awayTeam: { type: 'group-position', groupId: 'B', position: 2 },
    venueId: 'los_angeles',
    dateTimeUTC: '2026-06-28T18:00:00Z',
  },
  {
    id: 74,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'E', position: 1 },
    awayTeam: { type: 'group-position', position: 3, thirdPlacePool: 'A/B/C/D/F' },
    venueId: 'boston',
    dateTimeUTC: '2026-06-28T21:00:00Z',
  },
  {
    id: 75,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'F', position: 1 },
    awayTeam: { type: 'group-position', groupId: 'C', position: 2 },
    venueId: 'monterrey',
    dateTimeUTC: '2026-06-28T18:00:00Z',
  },
  {
    id: 76,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'C', position: 1 },
    awayTeam: { type: 'group-position', groupId: 'F', position: 2 },
    venueId: 'houston',
    dateTimeUTC: '2026-06-28T21:00:00Z',
  },
  {
    id: 77,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'I', position: 1 },
    awayTeam: { type: 'group-position', position: 3, thirdPlacePool: 'C/D/F/G/H' },
    venueId: 'new_york',
    dateTimeUTC: '2026-06-29T18:00:00Z',
  },
  {
    id: 78,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'E', position: 2 },
    awayTeam: { type: 'group-position', groupId: 'I', position: 2 },
    venueId: 'dallas',
    dateTimeUTC: '2026-06-29T21:00:00Z',
  },
  {
    id: 79,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'A', position: 1 },
    awayTeam: { type: 'group-position', position: 3, thirdPlacePool: 'C/E/F/H/I' },
    venueId: 'mexico_city',
    dateTimeUTC: '2026-06-29T18:00:00Z',
  },
  {
    id: 80,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'L', position: 1 },
    awayTeam: { type: 'group-position', position: 3, thirdPlacePool: 'E/H/I/J/K' },
    venueId: 'atlanta',
    dateTimeUTC: '2026-06-29T21:00:00Z',
  },

  // ── Right Side ───────────────────────────────────────────────
  {
    id: 81,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'D', position: 1 },
    awayTeam: { type: 'group-position', position: 3, thirdPlacePool: 'B/E/F/I/J' },
    venueId: 'san_francisco',
    dateTimeUTC: '2026-06-30T18:00:00Z',
  },
  {
    id: 82,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'G', position: 1 },
    awayTeam: { type: 'group-position', position: 3, thirdPlacePool: 'A/E/H/I/J' },
    venueId: 'seattle',
    dateTimeUTC: '2026-06-30T21:00:00Z',
  },
  {
    id: 83,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'K', position: 2 },
    awayTeam: { type: 'group-position', groupId: 'L', position: 2 },
    venueId: 'toronto',
    dateTimeUTC: '2026-06-30T18:00:00Z',
  },
  {
    id: 84,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'H', position: 1 },
    awayTeam: { type: 'group-position', groupId: 'J', position: 2 },
    venueId: 'los_angeles',
    dateTimeUTC: '2026-06-30T21:00:00Z',
  },
  {
    id: 85,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'B', position: 1 },
    awayTeam: { type: 'group-position', position: 3, thirdPlacePool: 'E/F/G/I/J' },
    venueId: 'vancouver',
    dateTimeUTC: '2026-06-30T18:00:00Z',
  },
  {
    id: 86,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'J', position: 1 },
    awayTeam: { type: 'group-position', groupId: 'H', position: 2 },
    venueId: 'miami',
    dateTimeUTC: '2026-06-30T21:00:00Z',
  },
  {
    id: 87,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'K', position: 1 },
    awayTeam: { type: 'group-position', position: 3, thirdPlacePool: 'D/E/I/J/L' },
    venueId: 'kansas_city',
    dateTimeUTC: '2026-06-30T18:00:00Z',
  },
  {
    id: 88,
    stage: 'r32',
    homeTeam: { type: 'group-position', groupId: 'D', position: 2 },
    awayTeam: { type: 'group-position', groupId: 'G', position: 2 },
    venueId: 'dallas',
    dateTimeUTC: '2026-06-30T21:00:00Z',
  },

  // ════════════════════════════════════════════════════════════════
  //  ROUND OF 16 — Jul 3-4
  // ════════════════════════════════════════════════════════════════

  // ── Left Side ────────────────────────────────────────────────
  {
    id: 89,
    stage: 'r16',
    homeTeam: { type: 'winner', matchId: 74 },
    awayTeam: { type: 'winner', matchId: 77 },
    venueId: 'boston',
    dateTimeUTC: '2026-07-03T18:00:00Z',
  },
  {
    id: 90,
    stage: 'r16',
    homeTeam: { type: 'winner', matchId: 73 },
    awayTeam: { type: 'winner', matchId: 75 },
    venueId: 'monterrey',
    dateTimeUTC: '2026-07-03T21:00:00Z',
  },
  {
    id: 91,
    stage: 'r16',
    homeTeam: { type: 'winner', matchId: 76 },
    awayTeam: { type: 'winner', matchId: 78 },
    venueId: 'houston',
    dateTimeUTC: '2026-07-03T18:00:00Z',
  },
  {
    id: 92,
    stage: 'r16',
    homeTeam: { type: 'winner', matchId: 79 },
    awayTeam: { type: 'winner', matchId: 80 },
    venueId: 'atlanta',
    dateTimeUTC: '2026-07-03T21:00:00Z',
  },

  // ── Right Side ───────────────────────────────────────────────
  {
    id: 93,
    stage: 'r16',
    homeTeam: { type: 'winner', matchId: 83 },
    awayTeam: { type: 'winner', matchId: 84 },
    venueId: 'los_angeles',
    dateTimeUTC: '2026-07-04T18:00:00Z',
  },
  {
    id: 94,
    stage: 'r16',
    homeTeam: { type: 'winner', matchId: 81 },
    awayTeam: { type: 'winner', matchId: 82 },
    venueId: 'seattle',
    dateTimeUTC: '2026-07-04T21:00:00Z',
  },
  {
    id: 95,
    stage: 'r16',
    homeTeam: { type: 'winner', matchId: 86 },
    awayTeam: { type: 'winner', matchId: 88 },
    venueId: 'miami',
    dateTimeUTC: '2026-07-04T18:00:00Z',
  },
  {
    id: 96,
    stage: 'r16',
    homeTeam: { type: 'winner', matchId: 85 },
    awayTeam: { type: 'winner', matchId: 87 },
    venueId: 'kansas_city',
    dateTimeUTC: '2026-07-04T21:00:00Z',
  },

  // ════════════════════════════════════════════════════════════════
  //  QUARTERFINALS — Jul 8-9
  // ════════════════════════════════════════════════════════════════

  {
    id: 97,
    stage: 'qf',
    homeTeam: { type: 'winner', matchId: 89 },
    awayTeam: { type: 'winner', matchId: 90 },
    venueId: 'boston',
    dateTimeUTC: '2026-07-08T21:00:00Z',
  },
  {
    id: 98,
    stage: 'qf',
    homeTeam: { type: 'winner', matchId: 93 },
    awayTeam: { type: 'winner', matchId: 94 },
    venueId: 'los_angeles',
    dateTimeUTC: '2026-07-08T18:00:00Z',
  },
  {
    id: 99,
    stage: 'qf',
    homeTeam: { type: 'winner', matchId: 91 },
    awayTeam: { type: 'winner', matchId: 92 },
    venueId: 'miami',
    dateTimeUTC: '2026-07-09T21:00:00Z',
  },
  {
    id: 100,
    stage: 'qf',
    homeTeam: { type: 'winner', matchId: 95 },
    awayTeam: { type: 'winner', matchId: 96 },
    venueId: 'kansas_city',
    dateTimeUTC: '2026-07-09T18:00:00Z',
  },

  // ════════════════════════════════════════════════════════════════
  //  SEMIFINALS — Jul 14-15
  // ════════════════════════════════════════════════════════════════

  {
    id: 101,
    stage: 'sf',
    homeTeam: { type: 'winner', matchId: 97 },
    awayTeam: { type: 'winner', matchId: 99 },
    venueId: 'dallas',
    dateTimeUTC: '2026-07-14T21:00:00Z',
  },
  {
    id: 102,
    stage: 'sf',
    homeTeam: { type: 'winner', matchId: 98 },
    awayTeam: { type: 'winner', matchId: 100 },
    venueId: 'atlanta',
    dateTimeUTC: '2026-07-15T21:00:00Z',
  },

  // ════════════════════════════════════════════════════════════════
  //  THIRD-PLACE PLAY-OFF — Jul 18
  // ════════════════════════════════════════════════════════════════

  {
    id: 103,
    stage: '3rd',
    homeTeam: { type: 'loser', matchId: 101 },
    awayTeam: { type: 'loser', matchId: 102 },
    venueId: 'miami',
    dateTimeUTC: '2026-07-18T21:00:00Z',
  },

  // ════════════════════════════════════════════════════════════════
  //  FINAL — Jul 19
  // ════════════════════════════════════════════════════════════════

  {
    id: 104,
    stage: 'final',
    homeTeam: { type: 'winner', matchId: 101 },
    awayTeam: { type: 'winner', matchId: 102 },
    venueId: 'new_york',
    dateTimeUTC: '2026-07-19T21:00:00Z',
  },
]

// ── Helper functions ─────────────────────────────────────────────

/**
 * Return all matches in a given group.
 */
export function getMatchesByGroup(groupId: GroupId): Match[] {
  return MATCHES.filter((m) => m.group === groupId)
}

/**
 * Return all matches in a given tournament stage.
 */
export function getMatchesByStage(stage: MatchStage): Match[] {
  return MATCHES.filter((m) => m.stage === stage)
}

/**
 * Return all matches scheduled on a given date (YYYY-MM-DD format).
 * Compares against the UTC date portion of `dateTimeUTC`.
 */
export function getMatchesByDate(date: string): Match[] {
  return MATCHES.filter((m) => m.dateTimeUTC.startsWith(date))
}

/**
 * Return all group-stage matches involving a specific team id.
 * Only searches group matches where team ids are concrete strings.
 */
export function getMatchesByTeam(teamId: string): Match[] {
  return MATCHES.filter(
    (m) =>
      m.stage === 'group' &&
      (m.homeTeam === teamId || m.awayTeam === teamId),
  )
}

/**
 * Look up a match by its sequential id (1-104).
 * Throws if the id is not found (indicates a data bug).
 */
export function getMatch(id: number): Match {
  const match = MATCHES.find((m) => m.id === id)
  if (!match) {
    throw new Error(`Unknown match id: ${id}`)
  }
  return match
}
