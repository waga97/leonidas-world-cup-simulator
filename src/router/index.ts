import { createRouter, createWebHistory } from 'vue-router'

const HomeView = () => import('@/views/HomeView.vue')
const ScheduleView = () => import('@/views/ScheduleView.vue')
const GroupsView = () => import('@/views/GroupsView.vue')
const BracketView = () => import('@/views/BracketView.vue')
const TeamsView = () => import('@/views/TeamsView.vue')
const SimulateView = () => import('@/views/SimulateView.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/schedule',
      name: 'schedule',
      component: ScheduleView,
    },
    {
      path: '/groups',
      name: 'groups',
      component: GroupsView,
    },
    {
      path: '/bracket',
      name: 'bracket',
      component: BracketView,
    },
    {
      path: '/teams',
      name: 'teams',
      component: TeamsView,
    },
    {
      path: '/teams/:id',
      name: 'team-detail',
      component: TeamsView,
    },
    {
      path: '/simulate',
      name: 'simulate',
      component: SimulateView,
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  },
})

export default router
