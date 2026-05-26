# 2026 FIFA World Cup Simulator / Predictor — Project Plan

## Tech Stack
- **Vue 3** (Composition API + `<script setup>`)
- **TypeScript** (strict mode)
- **Vite** (build tool)
- **pnpm** (package manager)

---

## Part 1: Tournament Rules & Data (Research Complete)

### Format
- **48 teams** in **12 groups of 4**
- Each team plays **3 group matches**
- **Top 2** from each group + **8 best 3rd-placed teams** → Round of 32
- Total: **104 matches** (72 group stage + 32 knockout)
- Tournament: **June 11 – July 19, 2026**

### Group Stage Tiebreakers (within a group)
1. Points (3 for win, 1 for draw, 0 for loss)
2. Goal difference
3. Goals scored
4. Head-to-head: points → GD → goals scored (between tied teams)
5. Fair play score (fewer cards = better)
6. FIFA World Ranking

### Third-Place Team Ranking (across all 12 groups)
1. Points
2. Goal difference
3. Goals scored
4. Team conduct score
5. FIFA World Ranking

### 495 Third-Place Combinations
- C(12,8) = 495 possible combinations of which 8 groups send a 3rd-place team
- Each combination has a pre-defined mapping in FIFA's Annex C
- Determines which group winner faces which 3rd-place team in Round of 32

### Knockout Rules
- 90 minutes → 30 min extra time (2×15) → penalty shootout (best of 5, then sudden death)
- 4 knockout rounds: R32 → R16 → QF → SF → Final
- Third-place match exists

### The 12 Groups (Draw: Dec 5, 2025)

| Group | Team 1 | Team 2 | Team 3 | Team 4 |
|-------|--------|--------|--------|--------|
| A | Mexico | South Africa | South Korea | UEFA Playoff D* |
| B | Canada | Switzerland | Qatar | UEFA Playoff A* |
| C | Brazil | Morocco | Scotland | Haiti |
| D | United States | Paraguay | Australia | UEFA Playoff C* |
| E | Germany | Ivory Coast | Ecuador | Curaçao |
| F | Netherlands | Japan | Tunisia | UEFA Playoff B* |
| G | Belgium | Egypt | Iran | New Zealand |
| H | Spain | Cape Verde | Saudi Arabia | Uruguay |
| I | France | Senegal | Norway | Intercon. Playoff 2* |
| J | Argentina | Algeria | Austria | Jordan |
| K | Portugal | Colombia | Uzbekistan | Intercon. Playoff 1* |
| L | England | Croatia | Ghana | Panama |

*6 spots TBD via March 2026 playoffs:
- UEFA Playoff A: Italy / Wales / Bosnia-Herzegovina / Northern Ireland
- UEFA Playoff B: Ukraine / Sweden / Poland / Albania
- UEFA Playoff C: Türkiye / Romania / Slovakia / Kosovo
- UEFA Playoff D: Denmark / Czechia / Republic of Ireland / North Macedonia
- Intercontinental Playoff 1: DR Congo / Jamaica / New Caledonia
- Intercontinental Playoff 2: Bolivia / Suriname / Iraq

### 16 Venues

| FIFA Name | Stadium | City | Country | Capacity |
|-----------|---------|------|---------|----------|
| Dallas Stadium | AT&T Stadium | Arlington, TX | USA | ~94,000 |
| Mexico City Stadium | Estadio Azteca | Mexico City | MEX | ~87,523 |
| New York/NJ Stadium | MetLife Stadium | East Rutherford, NJ | USA | ~82,500 |
| Kansas City Stadium | Arrowhead Stadium | Kansas City, MO | USA | ~76,416 |
| Atlanta Stadium | Mercedes-Benz Stadium | Atlanta, GA | USA | ~75,000 |
| Houston Stadium | NRG Stadium | Houston, TX | USA | ~72,000 |
| San Francisco Stadium | Levi's Stadium | Santa Clara, CA | USA | ~71,000 |
| Los Angeles Stadium | SoFi Stadium | Inglewood, CA | USA | ~70,000 |
| Philadelphia Stadium | Lincoln Financial Field | Philadelphia, PA | USA | ~69,000 |
| Seattle Stadium | Lumen Field | Seattle, WA | USA | ~69,000 |
| Boston Stadium | Gillette Stadium | Foxborough, MA | USA | ~65,000 |
| Miami Stadium | Hard Rock Stadium | Miami Gardens, FL | USA | ~65,000 |
| Vancouver Stadium | BC Place | Vancouver, BC | CAN | ~54,000 |
| Monterrey Stadium | Estadio BBVA | Guadalupe, NL | MEX | ~53,500 |
| Guadalajara Stadium | Estadio Akron | Zapopan, JAL | MEX | ~48,000 |
| Toronto Stadium | BMO Field | Toronto, ON | CAN | ~45,000 |

### Complete Knockout Bracket Structure

#### Round of 32 (Matches 73–88)

**LEFT SIDE (Path to SF1):**
| Match | Home Side | Away Side | Venue |
|-------|-----------|-----------|-------|
| M73 | 2nd Group A | 2nd Group B | Los Angeles |
| M74 | 1st Group E | 3rd (A/B/C/D/F) | Boston |
| M75 | 1st Group F | 2nd Group C | Monterrey |
| M76 | 1st Group C | 2nd Group F | Houston |
| M77 | 1st Group I | 3rd (C/D/F/G/H) | New York/NJ |
| M78 | 2nd Group E | 2nd Group I | Dallas |
| M79 | 1st Group A | 3rd (C/E/F/H/I) | Mexico City |
| M80 | 1st Group L | 3rd (E/H/I/J/K) | Atlanta |

**RIGHT SIDE (Path to SF2):**
| Match | Home Side | Away Side | Venue |
|-------|-----------|-----------|-------|
| M81 | 1st Group D | 3rd (B/E/F/I/J) | San Francisco |
| M82 | 1st Group G | 3rd (A/E/H/I/J) | Seattle |
| M83 | 2nd Group K | 2nd Group L | Toronto |
| M84 | 1st Group H | 2nd Group J | Los Angeles |
| M85 | 1st Group B | 3rd (E/F/G/I/J) | Vancouver |
| M86 | 1st Group J | 2nd Group H | Miami |
| M87 | 1st Group K | 3rd (D/E/I/J/L) | Kansas City |
| M88 | 2nd Group D | 2nd Group G | Dallas |

#### Round of 16 (Matches 89–96)

**LEFT:** M89 = W(M74) vs W(M77) · M90 = W(M73) vs W(M75) · M91 = W(M76) vs W(M78) · M92 = W(M79) vs W(M80)

**RIGHT:** M93 = W(M83) vs W(M84) · M94 = W(M81) vs W(M82) · M95 = W(M86) vs W(M88) · M96 = W(M85) vs W(M87)

#### Quarterfinals (Matches 97–100)
- M97 = W(M89) vs W(M90) — Boston
- M98 = W(M93) vs W(M94) — Los Angeles
- M99 = W(M91) vs W(M92) — Miami
- M100 = W(M95) vs W(M96) — Kansas City

#### Semifinals (Matches 101–102)
- M101 (SF1) = W(M97) vs W(M99) — Dallas (July 14)
- M102 (SF2) = W(M98) vs W(M100) — Atlanta (July 15)

#### Final & 3rd Place
- M103 (3rd Place) = L(M101) vs L(M102) — Miami (July 18)
- M104 (Final) = W(M101) vs W(M102) — MetLife Stadium, NJ (July 19)

---

## Part 2: Feature Scope

### Core Features

1. **Full Match Schedule**
   - All 104 matches displayed with dates, times, venues, and teams
   - GMT timezone selector — user picks their preferred timezone and all times convert
   - Filter by: group, team, venue, date, stage (group/R32/R16/QF/SF/Final)
   - Day-by-day view and calendar view options

2. **Group Stage Simulator**
   - Input scores for all 72 group matches
   - Auto-calculate standings using FIFA tiebreaker rules
   - Show live group tables with Pts, W, D, L, GF, GA, GD
   - Highlight qualified teams (1st, 2nd, 3rd-qualified, eliminated)
   - Auto-rank third-placed teams across all 12 groups
   - Determine which 8 third-placed teams advance

3. **Knockout Bracket Predictor**
   - Auto-populate R32 based on group results + 495 combination logic
   - Interactive bracket — click to advance winners through each round
   - Visual bracket tree from R32 → Final
   - Show match details (venue, date, time) for each knockout game
   - Two-sided bracket (left path / right path to final)

4. **Team Profiles**
   - Flag, FIFA ranking, confederation, group assignment
   - Team's full schedule (group + potential knockout path)
   - Historical World Cup appearances/results

5. **Prediction Mode**
   - Predict all group match scores → auto-generate bracket
   - Predict knockout winners → pick your champion
   - Shareable predictions (URL-based or export)

### Nice-to-Have Features
- Random simulation (auto-generate results based on FIFA rankings/odds)
- Head-to-head comparison between any two teams
- Stats dashboard (top scorers placeholder, cards, etc.)
- Dark/light theme toggle
- Mobile-first responsive design
- PWA support for offline use

---

## Part 3: Architecture (Vue 3 + TypeScript + Vite + pnpm)

### Project Structure (SOLID + DRY)
```
src/
├── assets/              # Static assets (flags, images, fonts)
├── composables/         # Reusable composition functions (hooks)
│   ├── useTimezone.ts        # Timezone conversion logic
│   ├── useGroupStandings.ts  # Group tiebreaker calculations
│   ├── useThirdPlace.ts      # Third-place ranking + 495 combos
│   ├── useBracket.ts         # Knockout bracket state management
│   └── usePredictions.ts     # User prediction state
├── components/          # UI components (Single Responsibility)
│   ├── schedule/             # Schedule-related components
│   ├── groups/               # Group stage components
│   ├── bracket/              # Knockout bracket components
│   ├── teams/                # Team profile components
│   └── common/               # Shared UI primitives
├── data/                # Static tournament data
│   ├── teams.ts              # All 48 teams + metadata
│   ├── groups.ts             # Group assignments
│   ├── venues.ts             # All 16 venues
│   ├── schedule.ts           # All 104 match fixtures
│   ├── thirdPlaceCombos.ts   # 495 combinations lookup table
│   └── bracketStructure.ts   # Knockout bracket wiring (M73→M104)
├── types/               # TypeScript interfaces & types
│   ├── team.ts
│   ├── match.ts
│   ├── group.ts
│   ├── venue.ts
│   └── bracket.ts
├── utils/               # Pure utility functions
│   ├── tiebreakers.ts        # FIFA tiebreaker algorithm
│   ├── timezone.ts           # Time conversion helpers
│   └── formatting.ts         # Display formatters
├── views/               # Page-level components (routes)
│   ├── HomeView.vue
│   ├── ScheduleView.vue
│   ├── GroupsView.vue
│   ├── BracketView.vue
│   ├── TeamsView.vue
│   └── TeamDetailView.vue
├── router/              # Vue Router config
├── stores/              # Pinia stores (if needed)
├── design/              # Design tokens & theme
│   ├── tokens.css            # CSS custom properties
│   └── typography.css        # Font imports & type scale
├── App.vue
└── main.ts
```

### Key Design Decisions
- **Pinia** for state management (predictions, user selections)
- **Vue Router** for navigation between views
- **CSS Custom Properties** for design tokens (not Tailwind — we want distinctive design)
- **No UI library** — all components hand-crafted for unique look
- **Flag SVGs** — use country flag SVGs for crisp rendering at any size
- **Timezone handling** — `Intl.DateTimeFormat` API (native, no dependency)

---

## Part 4: Data Model (TypeScript Types)

```typescript
interface Team {
  id: string           // 'BRA', 'GER', etc.
  name: string
  shortName: string    // 3-letter code
  flag: string         // SVG path or emoji
  confederation: Confederation
  fifaRanking: number
  group: GroupId
  isPlayoffTeam: boolean
  playoffSlot?: string // e.g., 'UEFA Playoff A'
}

interface Venue {
  id: string
  fifaName: string     // 'Dallas Stadium'
  actualName: string   // 'AT&T Stadium'
  city: string
  country: 'USA' | 'CAN' | 'MEX'
  capacity: number
  region: 'Western' | 'Central' | 'Eastern'
  timezone: string     // IANA timezone
  coordinates: { lat: number; lng: number }
}

interface Match {
  id: number           // 1–104
  stage: MatchStage    // 'group' | 'r32' | 'r16' | 'qf' | 'sf' | '3rd' | 'final'
  group?: GroupId
  homeTeamId: string | BracketRef
  awayTeamId: string | BracketRef
  venueId: string
  dateTimeUTC: string  // ISO 8601
  score?: { home: number; away: number }
  extraTime?: { home: number; away: number }
  penalties?: { home: number; away: number }
}

interface GroupStanding {
  teamId: string
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  points: number
  position: 1 | 2 | 3 | 4
  qualified: boolean
  qualifiedAs: '1st' | '2nd' | '3rd-qualified' | 'eliminated'
}

type GroupId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K' | 'L'
type Confederation = 'UEFA' | 'CONMEBOL' | 'CONCACAF' | 'CAF' | 'AFC' | 'OFC'
type MatchStage = 'group' | 'r32' | 'r16' | 'qf' | 'sf' | '3rd' | 'final'
```

---

## NEXT STEP: UI/UX Research

Before any coding, we will research and design the visual identity:
- Mood boards / reference sites for inspiration
- Typography selection (distinctive, not AI-slop)
- Color palette design
- Layout patterns and spatial composition
- Motion/animation strategy
- Component design language

This will be planned separately before implementation begins.
