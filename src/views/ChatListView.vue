<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useRouter, useRoute } from 'vue-router'
import { formatMessageTime } from '@/stores/chat'
import ChatItem from '@/components/ChatItem.vue'

const store = useChatStore()
const router = useRouter()
const route = useRoute()

const keyword = ref(store.search)

// Keep the store's search in sync as the user types (onChange behaviour).
watch(keyword, (value) => {
  store.setSearch(value)
})

const filteredChats = computed(() => store.filteredChats)
const toggleSearch = ref(false)

function selectChat(chatId: string) {
  store.markRead(chatId)
  router.push({ name: 'chat', params: { id: chatId } })
}

function HandleClick() {
  toggleSearch.value = !toggleSearch.value
}
</script>

<template>
  <div class="chat-list-page">
    <div class="list-header">
      <div v-if="!toggleSearch">
        <h1 class="title">AnimeChat</h1>
        <p class="subtitle">Your conversations</p>
      </div>
      <sakuga-input v-else :value="keyword" @input="keyword = $event.detail" type="text" placeholder="Search by name"
        autocomplete="off" />
      <svg @click="HandleClick" width="50" height="50" viewBox="0 0 24 24" className="w-6 h-6 text-gray-500" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
    </div>


    <div class="list">
      <ChatItem v-for="chat in filteredChats" :key="chat.id" :chat="chat" :time="formatMessageTime(chat.lastMessageAt)"
        @select="selectChat" />
      <div v-if="filteredChats.length === 0" class="empty">
        <p>No chats match your search.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-list-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  box-sizing: border-box;
}

.list-header {
  padding: 22px 20px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.title {
  font-weight: 800;
  font-size: 28px;
  letter-spacing: -0.4px;
  color: var(--sk-ink);
  margin: 0 0 2px;
}

.subtitle {
  color: var(--sk-dim);
  font-size: 14px;
  margin: 0;
}

.list {
  flex: 1;
  overflow-y: auto;
  padding: 0 12px 24px;
  box-sizing: border-box;
}

.empty {
  padding: 16px;
  color: var(--sk-dim);
  text-align: center;
}
</style>
