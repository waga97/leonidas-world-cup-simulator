/**
 * UI state store for the 2026 FIFA World Cup simulator.
 *
 * Manages navigation, filters, view preferences, and modal state.
 * This store is ephemeral — it does not persist to localStorage.
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUIStore = defineStore('ui', () => {
  // ---------------------------------------------------------------------------
  // NAVIGATION
  // ---------------------------------------------------------------------------

  /** The currently active route name. */
  const activeRoute = ref<string>('home')

  // ---------------------------------------------------------------------------
  // SCHEDULE FILTERS
  // ---------------------------------------------------------------------------

  /** Active filters for the schedule view. */
  const scheduleFilter = ref<{
    stage: string | null
    group: string | null
    team: string | null
    date: string | null
  }>({
    stage: null,
    group: null,
    team: null,
    date: null,
  })

  // ---------------------------------------------------------------------------
  // GROUPS VIEW
  // ---------------------------------------------------------------------------

  /** Which group is currently selected in the groups view. */
  const selectedGroup = ref<string>('A')

  // ---------------------------------------------------------------------------
  // BRACKET VIEW
  // ---------------------------------------------------------------------------

  /** Zoom level for the bracket visualization. */
  const bracketZoom = ref<number>(1)

  // ---------------------------------------------------------------------------
  // MOBILE NAV
  // ---------------------------------------------------------------------------

  /** Whether the mobile navigation drawer is open. */
  const mobileNavOpen = ref<boolean>(false)

  // ---------------------------------------------------------------------------
  // MODAL
  // ---------------------------------------------------------------------------

  /** Name of the currently active modal, or null if no modal is open. */
  const activeModal = ref<string | null>(null)

  /** Arbitrary data payload associated with the active modal. */
  const modalData = ref<unknown>(null)

  /**
   * Open a modal by name, optionally passing data to it.
   */
  function openModal(name: string, data?: unknown): void {
    activeModal.value = name
    modalData.value = data ?? null
  }

  /**
   * Close the active modal and clear its data.
   */
  function closeModal(): void {
    activeModal.value = null
    modalData.value = null
  }

  // ---------------------------------------------------------------------------
  // FILTER HELPERS
  // ---------------------------------------------------------------------------

  /**
   * Reset all schedule filters to their default (null) values.
   */
  function resetFilters(): void {
    scheduleFilter.value = {
      stage: null,
      group: null,
      team: null,
      date: null,
    }
  }

  // ---------------------------------------------------------------------------
  // PUBLIC API
  // ---------------------------------------------------------------------------

  return {
    // State
    activeRoute,
    scheduleFilter,
    selectedGroup,
    bracketZoom,
    mobileNavOpen,
    activeModal,
    modalData,

    // Actions
    openModal,
    closeModal,
    resetFilters,
  }
})
