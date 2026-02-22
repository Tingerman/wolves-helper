import { createRouter, createWebHistory } from 'vue-router'
import LobbyView from '@/components/views/LobbyView.vue'
import GameRoomView from '@/components/views/GameRoomView.vue'

const routes = [
  {
    path: '/',
    name: 'Lobby',
    component: LobbyView,
    meta: { requiresAuth: false }
  },
  {
    path: '/room/:roomId',
    name: 'GameRoom',
    component: GameRoomView,
    meta: { requiresAuth: true },
    props: true
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router