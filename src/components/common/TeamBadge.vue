<script setup lang="ts">
/**
 * TeamBadge — displays a team's flag emoji and name/code.
 *
 * Renders inline: flag + text, sized by the `size` prop.
 * Playoff placeholder teams appear in dim white.
 */

import { computed } from 'vue'
import { getTeam } from '@/data/teams'

const props = withDefaults(
  defineProps<{
    teamId: string
    size?: 'sm' | 'md' | 'lg'
    showFlag?: boolean
    showName?: boolean
    variant?: 'full' | 'short'
  }>(),
  {
    size: 'md',
    showFlag: true,
    showName: true,
    variant: 'short',
  },
)

const team = computed(() => {
  try {
    return getTeam(props.teamId)
  } catch {
    return null
  }
})

const displayName = computed(() => {
  if (!team.value) return props.teamId
  return props.variant === 'full' ? team.value.name : team.value.shortName
})

const isPlaceholder = computed(() => team.value?.isPlayoffTeam ?? false)
</script>

<template>
  <span
    class="team-badge"
    :class="[`team-badge--${size}`, { 'team-badge--placeholder': isPlaceholder }]"
  >
    <span v-if="showFlag && team" class="team-badge__flag">{{ team.flag }}</span>
    <span v-if="showName" class="team-badge__name">{{ displayName }}</span>
  </span>
</template>

<style scoped>
.team-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--white);
  white-space: nowrap;
}

.team-badge--placeholder {
  color: var(--white-dim);
}

/* ── Small ──────────────────────────────────────── */
.team-badge--sm {
  gap: 6px;
}

.team-badge--sm .team-badge__flag {
  font-size: 12px;
  line-height: 1;
}

.team-badge--sm .team-badge__name {
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1;
}

/* ── Medium ─────────────────────────────────────── */
.team-badge--md {
  gap: 6px;
}

.team-badge--md .team-badge__flag {
  font-size: 16px;
  line-height: 1;
}

.team-badge--md .team-badge__name {
  font-family: var(--font-mono);
  font-size: 14px;
  line-height: 1;
}

/* ── Large ──────────────────────────────────────── */
.team-badge--lg {
  gap: 8px;
}

.team-badge--lg .team-badge__flag {
  font-size: 24px;
  line-height: 1;
}

.team-badge--lg .team-badge__name {
  font-family: var(--font-display);
  font-size: 20px;
  line-height: 1;
  text-transform: uppercase;
}
</style>
