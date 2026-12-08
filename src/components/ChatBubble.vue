<script setup lang="ts">
import { defineProps, computed } from 'vue'
import { formatMessageTime } from '@/stores/chat'
import { useChatStore } from '@/stores/chat'

const props = defineProps<{
  message: { id: string; text: string; senderId: string; createdAt: Date; read: boolean }
  isMe: boolean
}>()

const store = useChatStore()

const time = computed(() => formatMessageTime(props.message.createdAt))
</script>

<template>
  <div class="bubble-wrap" :class="{ 'bubble-wrap--me': isMe }">
    <div class="bubble" :class="{ 'bubble--me': isMe, 'bubble--them': !isMe }">
      <p class="text"><strong>{{ message.senderId === 'me' ? store.user?.name || 'You' : 'Them' }}</strong></p>
      <p class="text">{{ message.text }}</p>
      <span class="meta">
        {{ time }}
        <span v-if="isMe" class="status">{{ message.read ? '✓' : '' }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.bubble-wrap {
  display: flex;
  justify-content: flex-start;
  margin: 8px 16px;
  box-sizing: border-box;
}

.bubble-wrap--me {
  justify-content: flex-end;
}

.bubble {
  max-width: 70%;
  padding: 10px 14px;
  border-radius: 16px;
  font-size: 14.5px;
  line-height: 1.45;
  box-sizing: border-box;
  position: relative;
}

.bubble--them {
  background: var(--sk-card);
  border: 1px solid var(--ac-border);
  color: var(--sk-ink);
  border-bottom-left-radius: 4px;
}

.bubble--me {
  background: var(--sk-pri);
  color: var(--sk-pri-ink);
  border-bottom-right-radius: 4px;
}

.text {
  margin: 0 0 4px;
  word-break: break-word;
}

.meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: var(--sk-dim);
}

.bubble--me .meta {
  color: rgba(29, 26, 74, 0.65);
}

.status {
  font-size: 12px;
}
</style>
