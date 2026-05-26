<script setup lang="ts">
/**
 * BracketView -- knockout bracket visualization.
 *
 * Two-sided bracket: left path (M73-M80 -> M89-M92 -> M97/M99 -> M101)
 * and right path (M81-M88 -> M93-M96 -> M98/M100 -> M102), meeting at
 * the Final (M104) in the center. Third-place match (M103) below.
 *
 * Uses CSS Grid for layout with connecting lines between rounds.
 */

import { computed } from 'vue'
import type { ResolvedMatch } from '@/types'
import { useBracket } from '@/composables/useBracket'
import { useTournamentStore } from '@/stores/tournament'
import { useTimezone } from '@/composables/useTimezone'
import { TEAMS } from '@/data/teams'
import { MATCHES } from '@/data/schedule'
import TeamBadge from '@/components/common/TeamBadge.vue'

const store = useTournamentStore()
const { leftSide, rightSide, thirdPlace, final: finalMatch } = useBracket()
const { time } = useTimezone()

/* -- Round labels -- */

const roundLabels: Record<string, string> = {
  r32: 'ROUND OF 32',
  r16: 'ROUND OF 16',
  qf: 'QUARTER-FINALS',
  sf: 'SEMI-FINALS',
  final: 'FINAL',
}

/* -- Helper: get team short name or label for bracket display -- */

function getTeamLabel(teamId: string | null, fallbackLabel: string): string {
  if (!teamId) return fallbackLabel
  const team = TEAMS[teamId]
  return team ? team.shortName : teamId
}

function getTeamFlag(teamId: string | null): string {
  if (!teamId) return ''
  const team = TEAMS[teamId]
  return team ? team.flag : ''
}

/* -- Determine if a team row is the winner -- */

function isWinner(match: ResolvedMatch, side: 'home' | 'away'): boolean {
  if (!match.result) return false
  const teamId = side === 'home' ? match.homeTeamId : match.awayTeamId
  if (!teamId) return false
  return match.result.winnerId === teamId ||
    match.result.winnerId === side
}

function isLoser(match: ResolvedMatch, side: 'home' | 'away'): boolean {
  if (!match.result) return false
  return !isWinner(match, side)
}

function getScore(match: ResolvedMatch, side: 'home' | 'away'): string {
  if (!match.result) return ''
  return side === 'home'
    ? String(match.result.score.home)
    : String(match.result.score.away)
}

/* -- Check if both teams are resolved (clickable) -- */

function isBothTeamsResolved(match: ResolvedMatch): boolean {
  return !!match.homeTeamId && !!match.awayTeamId
}

/* -- Set knockout winner -- */

function selectWinner(match: ResolvedMatch, teamId: string): void {
  store.setKnockoutWinner(match.id, teamId)
}

/* -- Clear result with cascade to downstream matches -- */

function clearWithCascade(matchId: number, visited: Set<number> = new Set()): void {
  if (visited.has(matchId)) return
  visited.add(matchId)
  store.clearResult(matchId)
  // Find downstream matches that depend on this match
  const downstream = MATCHES.filter(m => {
    if (typeof m.homeTeam === 'object' && m.homeTeam.type === 'winner' && m.homeTeam.matchId === matchId) return true
    if (typeof m.awayTeam === 'object' && m.awayTeam.type === 'winner' && m.awayTeam.matchId === matchId) return true
    if (typeof m.homeTeam === 'object' && m.homeTeam.type === 'loser' && m.homeTeam.matchId === matchId) return true
    if (typeof m.awayTeam === 'object' && m.awayTeam.type === 'loser' && m.awayTeam.matchId === matchId) return true
    return false
  })
  for (const dm of downstream) {
    clearWithCascade(dm.id, visited)
  }
}
</script>

<template>
  <div class="bracket">
    <!-- ============================================================
         HEADER
         ============================================================ -->
    <header class="bracket__header">
      <h1 class="bracket__title">KNOCKOUT BRACKET</h1>
      <p class="bracket__meta">
        32 MATCHES &middot; JUNE 28 &ndash; JULY 19
      </p>
    </header>

    <!-- ============================================================
         BRACKET GRID
         ============================================================ -->
    <div class="bracket__container">
      <div class="bracket__grid">

        <!-- ── LEFT SIDE ── -->

        <!-- Left R32 -->
        <div class="bracket__col bracket__col--l-r32">
          <div class="bracket__round-label bracket__round-label--left">
            {{ roundLabels.r32 }}
          </div>
          <div class="bracket__matches">
            <div
              v-for="match in leftSide.r32"
              :key="match.id"
              class="bracket__match"
              :class="{ 'bracket__match--decided': isWinner(match, 'home') || isWinner(match, 'away') }"
            >
              <div class="bracket__match-id">M{{ match.id }}</div>
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'home'),
                  'bracket__team-row--loser': isLoser(match, 'home'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.homeTeamId && selectWinner(match, match.homeTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.homeTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.homeTeamId, match.homeTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'home') }}</span>
              </div>
              <div class="bracket__team-divider" />
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'away'),
                  'bracket__team-row--loser': isLoser(match, 'away'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.awayTeamId && selectWinner(match, match.awayTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.awayTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.awayTeamId, match.awayTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'away') }}</span>
              </div>
              <button
                v-if="isWinner(match, 'home') || isWinner(match, 'away')"
                class="bracket__match__clear"
                @click.stop="clearWithCascade(match.id)"
                title="Clear result"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <!-- Left R16 -->
        <div class="bracket__col bracket__col--l-r16">
          <div class="bracket__round-label bracket__round-label--left">
            {{ roundLabels.r16 }}
          </div>
          <div class="bracket__matches bracket__matches--r16">
            <div
              v-for="match in leftSide.r16"
              :key="match.id"
              class="bracket__match"
              :class="{ 'bracket__match--decided': isWinner(match, 'home') || isWinner(match, 'away') }"
            >
              <div class="bracket__match-id">M{{ match.id }}</div>
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'home'),
                  'bracket__team-row--loser': isLoser(match, 'home'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.homeTeamId && selectWinner(match, match.homeTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.homeTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.homeTeamId, match.homeTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'home') }}</span>
              </div>
              <div class="bracket__team-divider" />
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'away'),
                  'bracket__team-row--loser': isLoser(match, 'away'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.awayTeamId && selectWinner(match, match.awayTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.awayTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.awayTeamId, match.awayTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'away') }}</span>
              </div>
              <button
                v-if="isWinner(match, 'home') || isWinner(match, 'away')"
                class="bracket__match__clear"
                @click.stop="clearWithCascade(match.id)"
                title="Clear result"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <!-- Left QF -->
        <div class="bracket__col bracket__col--l-qf">
          <div class="bracket__round-label bracket__round-label--left">
            {{ roundLabels.qf }}
          </div>
          <div class="bracket__matches bracket__matches--qf">
            <div
              v-for="match in leftSide.qf"
              :key="match.id"
              class="bracket__match"
              :class="{ 'bracket__match--decided': isWinner(match, 'home') || isWinner(match, 'away') }"
            >
              <div class="bracket__match-id">M{{ match.id }}</div>
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'home'),
                  'bracket__team-row--loser': isLoser(match, 'home'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.homeTeamId && selectWinner(match, match.homeTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.homeTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.homeTeamId, match.homeTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'home') }}</span>
              </div>
              <div class="bracket__team-divider" />
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'away'),
                  'bracket__team-row--loser': isLoser(match, 'away'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.awayTeamId && selectWinner(match, match.awayTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.awayTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.awayTeamId, match.awayTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'away') }}</span>
              </div>
              <button
                v-if="isWinner(match, 'home') || isWinner(match, 'away')"
                class="bracket__match__clear"
                @click.stop="clearWithCascade(match.id)"
                title="Clear result"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <!-- Left SF -->
        <div class="bracket__col bracket__col--l-sf">
          <div class="bracket__round-label bracket__round-label--left">
            {{ roundLabels.sf }}
          </div>
          <div class="bracket__matches bracket__matches--sf">
            <div
              v-for="match in leftSide.sf"
              :key="match.id"
              class="bracket__match"
              :class="{ 'bracket__match--decided': isWinner(match, 'home') || isWinner(match, 'away') }"
            >
              <div class="bracket__match-id">M{{ match.id }}</div>
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'home'),
                  'bracket__team-row--loser': isLoser(match, 'home'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.homeTeamId && selectWinner(match, match.homeTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.homeTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.homeTeamId, match.homeTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'home') }}</span>
              </div>
              <div class="bracket__team-divider" />
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'away'),
                  'bracket__team-row--loser': isLoser(match, 'away'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.awayTeamId && selectWinner(match, match.awayTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.awayTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.awayTeamId, match.awayTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'away') }}</span>
              </div>
              <button
                v-if="isWinner(match, 'home') || isWinner(match, 'away')"
                class="bracket__match__clear"
                @click.stop="clearWithCascade(match.id)"
                title="Clear result"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <!-- ── FINAL (center) ── -->
        <div class="bracket__col bracket__col--final">
          <div class="bracket__round-label">
            {{ roundLabels.final }}
          </div>
          <div class="bracket__matches bracket__matches--final" v-if="finalMatch">
            <div
              class="bracket__match bracket__match--final"
              :class="{ 'bracket__match--decided': isWinner(finalMatch, 'home') || isWinner(finalMatch, 'away') }"
            >
              <div class="bracket__match-id">M{{ finalMatch.id }}</div>
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(finalMatch, 'home'),
                  'bracket__team-row--loser': isLoser(finalMatch, 'home'),
                  'bracket__team-row--clickable': isBothTeamsResolved(finalMatch),
                }"
                @click="isBothTeamsResolved(finalMatch) && finalMatch.homeTeamId && selectWinner(finalMatch, finalMatch.homeTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(finalMatch.homeTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(finalMatch.homeTeamId, finalMatch.homeTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(finalMatch, 'home') }}</span>
              </div>
              <div class="bracket__team-divider" />
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(finalMatch, 'away'),
                  'bracket__team-row--loser': isLoser(finalMatch, 'away'),
                  'bracket__team-row--clickable': isBothTeamsResolved(finalMatch),
                }"
                @click="isBothTeamsResolved(finalMatch) && finalMatch.awayTeamId && selectWinner(finalMatch, finalMatch.awayTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(finalMatch.awayTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(finalMatch.awayTeamId, finalMatch.awayTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(finalMatch, 'away') }}</span>
              </div>
              <button
                v-if="isWinner(finalMatch, 'home') || isWinner(finalMatch, 'away')"
                class="bracket__match__clear"
                @click.stop="clearWithCascade(finalMatch.id)"
                title="Clear result"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <!-- ── RIGHT SIDE ── -->

        <!-- Right SF -->
        <div class="bracket__col bracket__col--r-sf">
          <div class="bracket__round-label bracket__round-label--right">
            {{ roundLabels.sf }}
          </div>
          <div class="bracket__matches bracket__matches--sf">
            <div
              v-for="match in rightSide.sf"
              :key="match.id"
              class="bracket__match"
              :class="{ 'bracket__match--decided': isWinner(match, 'home') || isWinner(match, 'away') }"
            >
              <div class="bracket__match-id">M{{ match.id }}</div>
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'home'),
                  'bracket__team-row--loser': isLoser(match, 'home'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.homeTeamId && selectWinner(match, match.homeTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.homeTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.homeTeamId, match.homeTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'home') }}</span>
              </div>
              <div class="bracket__team-divider" />
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'away'),
                  'bracket__team-row--loser': isLoser(match, 'away'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.awayTeamId && selectWinner(match, match.awayTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.awayTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.awayTeamId, match.awayTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'away') }}</span>
              </div>
              <button
                v-if="isWinner(match, 'home') || isWinner(match, 'away')"
                class="bracket__match__clear"
                @click.stop="clearWithCascade(match.id)"
                title="Clear result"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <!-- Right QF -->
        <div class="bracket__col bracket__col--r-qf">
          <div class="bracket__round-label bracket__round-label--right">
            {{ roundLabels.qf }}
          </div>
          <div class="bracket__matches bracket__matches--qf">
            <div
              v-for="match in rightSide.qf"
              :key="match.id"
              class="bracket__match"
              :class="{ 'bracket__match--decided': isWinner(match, 'home') || isWinner(match, 'away') }"
            >
              <div class="bracket__match-id">M{{ match.id }}</div>
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'home'),
                  'bracket__team-row--loser': isLoser(match, 'home'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.homeTeamId && selectWinner(match, match.homeTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.homeTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.homeTeamId, match.homeTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'home') }}</span>
              </div>
              <div class="bracket__team-divider" />
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'away'),
                  'bracket__team-row--loser': isLoser(match, 'away'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.awayTeamId && selectWinner(match, match.awayTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.awayTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.awayTeamId, match.awayTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'away') }}</span>
              </div>
              <button
                v-if="isWinner(match, 'home') || isWinner(match, 'away')"
                class="bracket__match__clear"
                @click.stop="clearWithCascade(match.id)"
                title="Clear result"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <!-- Right R16 -->
        <div class="bracket__col bracket__col--r-r16">
          <div class="bracket__round-label bracket__round-label--right">
            {{ roundLabels.r16 }}
          </div>
          <div class="bracket__matches bracket__matches--r16">
            <div
              v-for="match in rightSide.r16"
              :key="match.id"
              class="bracket__match"
              :class="{ 'bracket__match--decided': isWinner(match, 'home') || isWinner(match, 'away') }"
            >
              <div class="bracket__match-id">M{{ match.id }}</div>
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'home'),
                  'bracket__team-row--loser': isLoser(match, 'home'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.homeTeamId && selectWinner(match, match.homeTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.homeTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.homeTeamId, match.homeTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'home') }}</span>
              </div>
              <div class="bracket__team-divider" />
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'away'),
                  'bracket__team-row--loser': isLoser(match, 'away'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.awayTeamId && selectWinner(match, match.awayTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.awayTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.awayTeamId, match.awayTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'away') }}</span>
              </div>
              <button
                v-if="isWinner(match, 'home') || isWinner(match, 'away')"
                class="bracket__match__clear"
                @click.stop="clearWithCascade(match.id)"
                title="Clear result"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <!-- Right R32 -->
        <div class="bracket__col bracket__col--r-r32">
          <div class="bracket__round-label bracket__round-label--right">
            {{ roundLabels.r32 }}
          </div>
          <div class="bracket__matches">
            <div
              v-for="match in rightSide.r32"
              :key="match.id"
              class="bracket__match"
              :class="{ 'bracket__match--decided': isWinner(match, 'home') || isWinner(match, 'away') }"
            >
              <div class="bracket__match-id">M{{ match.id }}</div>
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'home'),
                  'bracket__team-row--loser': isLoser(match, 'home'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.homeTeamId && selectWinner(match, match.homeTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.homeTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.homeTeamId, match.homeTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'home') }}</span>
              </div>
              <div class="bracket__team-divider" />
              <div
                class="bracket__team-row"
                :class="{
                  'bracket__team-row--winner': isWinner(match, 'away'),
                  'bracket__team-row--loser': isLoser(match, 'away'),
                  'bracket__team-row--clickable': isBothTeamsResolved(match),
                }"
                @click="isBothTeamsResolved(match) && match.awayTeamId && selectWinner(match, match.awayTeamId)"
              >
                <span class="bracket__team-flag">{{ getTeamFlag(match.awayTeamId) }}</span>
                <span class="bracket__team-name">
                  {{ getTeamLabel(match.awayTeamId, match.awayTeamLabel) }}
                </span>
                <span class="bracket__team-score">{{ getScore(match, 'away') }}</span>
              </div>
              <button
                v-if="isWinner(match, 'home') || isWinner(match, 'away')"
                class="bracket__match__clear"
                @click.stop="clearWithCascade(match.id)"
                title="Clear result"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ============================================================
         THIRD PLACE MATCH
         ============================================================ -->
    <div class="bracket__third-place" v-if="thirdPlace">
      <h2 class="bracket__third-title">THIRD PLACE PLAY-OFF</h2>
      <div
        class="bracket__match bracket__match--third"
        :class="{ 'bracket__match--decided': isWinner(thirdPlace, 'home') || isWinner(thirdPlace, 'away') }"
      >
        <div class="bracket__match-id">M{{ thirdPlace.id }}</div>
        <div
          class="bracket__team-row"
          :class="{
            'bracket__team-row--winner': isWinner(thirdPlace, 'home'),
            'bracket__team-row--loser': isLoser(thirdPlace, 'home'),
            'bracket__team-row--clickable': isBothTeamsResolved(thirdPlace),
          }"
          @click="isBothTeamsResolved(thirdPlace) && thirdPlace.homeTeamId && selectWinner(thirdPlace, thirdPlace.homeTeamId)"
        >
          <span class="bracket__team-flag">{{ getTeamFlag(thirdPlace.homeTeamId) }}</span>
          <span class="bracket__team-name">
            {{ getTeamLabel(thirdPlace.homeTeamId, thirdPlace.homeTeamLabel) }}
          </span>
          <span class="bracket__team-score">{{ getScore(thirdPlace, 'home') }}</span>
        </div>
        <div class="bracket__team-divider" />
        <div
          class="bracket__team-row"
          :class="{
            'bracket__team-row--winner': isWinner(thirdPlace, 'away'),
            'bracket__team-row--loser': isLoser(thirdPlace, 'away'),
            'bracket__team-row--clickable': isBothTeamsResolved(thirdPlace),
          }"
          @click="isBothTeamsResolved(thirdPlace) && thirdPlace.awayTeamId && selectWinner(thirdPlace, thirdPlace.awayTeamId)"
        >
          <span class="bracket__team-flag">{{ getTeamFlag(thirdPlace.awayTeamId) }}</span>
          <span class="bracket__team-name">
            {{ getTeamLabel(thirdPlace.awayTeamId, thirdPlace.awayTeamLabel) }}
          </span>
          <span class="bracket__team-score">{{ getScore(thirdPlace, 'away') }}</span>
        </div>
        <button
          v-if="isWinner(thirdPlace, 'home') || isWinner(thirdPlace, 'away')"
          class="bracket__match__clear"
          @click.stop="clearWithCascade(thirdPlace.id)"
          title="Clear result"
        >
          ×
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ============================================================
   LAYOUT
   ============================================================ */

.bracket {
  padding: 80px var(--sp-6) var(--sp-16);
  max-width: 1400px;
  margin: 0 auto;
}

/* ============================================================
   HEADER
   ============================================================ */

.bracket__header {
  margin-bottom: var(--sp-8);
}

.bracket__title {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
  animation: wipeIn 0.6s var(--ease-out) both;
}

.bracket__meta {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--white-dim);
  margin-top: var(--sp-2);
  animation: fadeSlideUp 0.4s var(--ease-out) both;
  animation-delay: 0.3s;
}

/* ============================================================
   BRACKET CONTAINER
   ============================================================ */

.bracket__container {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  padding-bottom: var(--sp-4);
}

.bracket__grid {
  display: grid;
  grid-template-columns:
    minmax(140px, 1fr)   /* L R32 */
    minmax(140px, 1fr)   /* L R16 */
    minmax(140px, 1fr)   /* L QF  */
    minmax(140px, 1fr)   /* L SF  */
    minmax(160px, 1.2fr) /* Final */
    minmax(140px, 1fr)   /* R SF  */
    minmax(140px, 1fr)   /* R QF  */
    minmax(140px, 1fr)   /* R R16 */
    minmax(140px, 1fr);  /* R R32 */
  gap: var(--sp-2);
  min-width: 1100px;
  animation: fadeIn 0.4s var(--ease-out) both;
  animation-delay: 0.5s;
}

/* ============================================================
   COLUMNS
   ============================================================ */

.bracket__col {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.bracket__col--l-r32  { grid-column: 1; }
.bracket__col--l-r16  { grid-column: 2; }
.bracket__col--l-qf   { grid-column: 3; }
.bracket__col--l-sf   { grid-column: 4; }
.bracket__col--final  { grid-column: 5; }
.bracket__col--r-sf   { grid-column: 6; }
.bracket__col--r-qf   { grid-column: 7; }
.bracket__col--r-r16  { grid-column: 8; }
.bracket__col--r-r32  { grid-column: 9; }

/* ============================================================
   ROUND LABELS
   ============================================================ */

.bracket__round-label {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  line-height: 1;
  text-transform: uppercase;
  color: var(--vermillion);
  letter-spacing: 0.08em;
  text-align: center;
  padding: var(--sp-2) 0;
  white-space: nowrap;
}

/* ============================================================
   MATCH LISTS
   ============================================================ */

.bracket__matches {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  justify-content: space-around;
  flex: 1;
}

.bracket__matches--r16 {
  gap: var(--sp-4);
}

.bracket__matches--qf {
  gap: var(--sp-8);
}

.bracket__matches--sf {
  gap: var(--sp-12);
}

.bracket__matches--final {
  justify-content: center;
}

/* ============================================================
   MATCH CARD (mini bracket card)
   ============================================================ */

.bracket__match {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--white-ghost);
  overflow: hidden;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.bracket__match:hover {
  border-color: var(--vermillion-dim);
  background: var(--surface-hover);
}

.bracket__match--final {
  border-color: var(--vermillion-dim);
}

.bracket__match--third {
  max-width: 220px;
}

.bracket__match-id {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.15em;
  color: var(--white-dim);
  padding: 2px var(--sp-2);
  text-align: right;
}

/* ============================================================
   TEAM ROW
   ============================================================ */

.bracket__team-row {
  display: flex;
  align-items: center;
  gap: var(--sp-1);
  padding: var(--sp-1) var(--sp-2);
  border-left: 2px solid transparent;
  min-height: 24px;
}

.bracket__team-row--winner {
  border-left-color: var(--vermillion);
}

.bracket__team-row--winner .bracket__team-name {
  color: var(--white);
}

.bracket__team-row--winner .bracket__team-score {
  color: var(--vermillion);
}

.bracket__team-row--loser .bracket__team-name {
  color: var(--white-dim);
}

.bracket__team-row--loser .bracket__team-score {
  color: var(--white-dim);
}

/* Clickable team rows in bracket cards */
.bracket__team-row--clickable {
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-out);
}

.bracket__team-row--clickable:hover {
  background: rgba(255, 60, 0, 0.08);
}

.bracket__team-flag {
  font-size: 12px;
  line-height: 1;
  flex-shrink: 0;
}

.bracket__team-name {
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1;
  color: var(--white);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
}

.bracket__team-score {
  font-family: var(--font-display);
  font-size: 16px;
  line-height: 1;
  color: var(--white);
  min-width: 16px;
  text-align: right;
  flex-shrink: 0;
}

/* ============================================================
   TEAM DIVIDER
   ============================================================ */

.bracket__team-divider {
  height: 1px;
  background: var(--white-ghost);
  margin: 0 var(--sp-2);
}

/* ============================================================
   CLEAR BUTTON FOR DECIDED MATCHES
   ============================================================ */

.bracket__match__clear {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 16px;
  height: 16px;
  background: none;
  border: none;
  color: var(--white-dim);
  font-size: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--duration-fast) var(--ease-out), color var(--duration-fast) var(--ease-out);
}

.bracket__match:hover .bracket__match__clear {
  opacity: 1;
}

.bracket__match__clear:hover {
  color: var(--loss);
}

/* ============================================================
   THIRD PLACE SECTION
   ============================================================ */

.bracket__third-place {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-4);
  padding-top: var(--sp-10);
  border-top: 1px solid var(--white-ghost);
  margin-top: var(--sp-10);
}

.bracket__third-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
}

/* ============================================================
   RESPONSIVE
   ============================================================ */

@media (max-width: 768px) {
  .bracket {
    padding: 72px var(--sp-4) var(--sp-12);
  }

  .bracket__grid {
    min-width: 900px;
  }
}
</style>
