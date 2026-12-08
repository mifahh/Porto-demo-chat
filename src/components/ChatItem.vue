<script setup lang="ts">
import { defineProps, defineEmits, computed } from 'vue'
import { formatMessageTime } from '@/stores/chat'

const props = defineProps<{
  chat: { id: string; name: string; avatar: string; unread: number; lastMessage: string; lastMessageAt: Date }
  time?: string
}>()

const emit = defineEmits<{ (e: 'select', id: string): void }>()

const avatarInitials = computed(() => {
  return props.chat.name
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('')
})
</script>

<template>
  <div
    class="chat-item"
    :class="{ unread: chat.unread > 0 }"
    @click="emit('select', chat.id)"
  >
    <img class="avatar" :src="chat.avatar" :alt="chat.name" loading="lazy" />
    <div class="body">
      <div class="header">
        <span class="name">{{ chat.name }}</span>
        <span class="time">{{ time ?? formatMessageTime(chat.lastMessageAt) }}</span>
      </div>
      <div class="preview">{{ chat.lastMessage }}</div>
    </div>
    <span v-if="chat.unread > 0" class="badge">{{ chat.unread }}</span>
  </div>
</template>

<style scoped>
.chat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 16px;
  cursor: pointer;
  box-sizing: border-box;
}
.chat-item:hover {
  background: rgba(143, 141, 247, 0.08);
}
.chat-item.unread {
  background: rgba(143, 141, 247, 0.14);
}
.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--sk-soft);
  border: 1px solid var(--ac-border);
  flex-shrink: 0;
}
.body {
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.name {
  font-weight: 600;
  color: var(--sk-ink);
  font-size: 15px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.2;
}
.time {
  font-size: 12.5px;
  color: var(--sk-dim);
  white-space: nowrap;
  flex-shrink: 0;
}
.preview {
  color: var(--sk-dim);
  font-size: 13.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 2px;
  line-height: 1.3;
}
.badge {
  background: var(--sk-acc);
  color: #fff;
  font-size: 11.5px;
  font-weight: 700;
  min-width: 20px;
  height: 20px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
  box-sizing: border-box;
  flex-shrink: 0;
}
</style>
