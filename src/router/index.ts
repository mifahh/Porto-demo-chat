import { createRouter, createWebHistory } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import LoginView from '@/views/LoginView.vue'
import ChatListView from '@/views/ChatListView.vue'
import ChatDetailView from '@/views/ChatDetailView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/chats', name: 'chats', component: ChatListView },
    { path: '/chat/:id', name: 'chat', component: ChatDetailView, props: true },
  ],
})

// Guard: status login disimpan di Pinia, jadi refresh halaman akan mengarahkan kembali ke login.
router.beforeEach((to, from, next) => {
  const store = useChatStore()
  const isAuthenticated = !!store.user
  if (to.name === 'login' && isAuthenticated) return next({ name: 'chats' })
  if (to.name !== 'login' && !isAuthenticated) return next({ name: 'login' })
  next()
})

export default router
