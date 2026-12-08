<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useRouter, useRoute } from 'vue-router'
import { formatMessageTime } from '@/stores/chat'
import ChatBubble from '@/components/ChatBubble.vue'

const store = useChatStore()
const router = useRouter()
const route = useRoute()

const chatId = route.params.id as string
const chat = computed(() => store.chats.find((c: { id: string }) => c.id === chatId))
const messages = computed(() => store.messagesOf(chatId))
const draft = ref('')
const scrollRef = ref<HTMLElement | null>(null)

function goBack() {
  router.push({ name: 'chats' })
}

function send() {
  const text = draft.value.trim()
  if (!text || !chat.value) return
  store.addMessage(chatId, text, 'me')
  store.markRead(chatId)
  draft.value = ''
  scrollToBottom()
  // Simulate a reply from the partner so the conversation feels alive.
  store.simulateReply(chatId)
}

function scrollToBottom() {
  nextTick(() => {
    const el = scrollRef.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

watch(messages, () => {
  scrollToBottom()
})

onMounted(() => {
  scrollToBottom()
})
</script>

<template>
  <div class="chat-detail-page">
    <header class="detail-header">
      <sakuga-button icon='<path d="M19 12H5M12 19l-7-7 7-7" fill="none"/>' label="Back" @click="goBack" />
      <div class="detail-identity" style="display:contents;">
        <img class="avatar" :src="chat?.avatar" :alt="store.user?.name || chat?.name" />
        <div>
          <div class="display-name">{{ chat?.name || 'User' }}</div>
          <div class="status-text">online</div>
        </div>
      </div>
    </header>

    <div class="detail-body">
      <div ref="scrollRef" class="messages" @scroll.self>
        <ChatBubble v-for="message in messages" :key="message.id" :message="message"
          :is-me="message.senderId === 'me'" />
        <div v-if="messages.length === 0" class="empty">
          No messages yet. Say hello!
        </div>
      </div>

      <footer class="composer">
        <div class="composer-inner">
          <sakuga-input :value="draft" @input="draft = $event.detail" @keydown.enter.exact="send" type="text"
            placeholder="Type a message..." autocomplete="off" />
          <sakuga-button label="Send" icon='<path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" fill="none"/>'
            :disabled="!draft.trim() || !chat" @click="send" />
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.chat-detail-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  box-sizing: border-box;
  background: var(--ac-bg);
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  box-sizing: border-box;
  border-bottom: 1px solid var(--ac-border);
  background: var(--sk-card);
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--sk-soft);
  border: 1px solid var(--ac-border);
  flex-shrink: 0;
}

.display-name {
  font-weight: 700;
  color: var(--sk-ink);
  font-size: 16px;
  line-height: 1.2;
}

.status-text {
  font-size: 12.5px;
  color: var(--sk-dim);
}

.detail-body {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  max-width: 720px;
  margin: 0 auto;
  width: 100%;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 18px 16px 10px;
  box-sizing: border-box;
}

.empty {
  color: var(--sk-dim);
  text-align: center;
  margin-top: 24px;
}

.composer {
  padding: 12px 16px;
  box-sizing: border-box;
  border-top: 1px solid var(--ac-border);
  background: var(--sk-card);
}

.composer-inner {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  max-width: 720px;
  margin: 0 auto;
}

.composer-inner sakuga-input {
  flex: 1;
  min-width: 0;
}
</style>
