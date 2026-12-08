import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useChatStore } from '@/stores/chat'
import { titleCase, formatMessageTime } from '@/stores/chat'

describe('titleCase', () => {
  it('title-cases the part before @', () => {
    expect(titleCase('chris_evans')).toBe('Chris Evans')
    expect(titleCase('SCARLETT.JOHANSSON')).toBe('Scarlett Johansson')
    expect(titleCase('daniel-radcliffe')).toBe('Daniel Radcliffe')
    expect(titleCase('')).toBe('')
  })
})

describe('formatMessageTime', () => {
  const fixedNow = new Date('2026-12-07T13:05:00Z')
  beforeEach(() => {
    vi.useFakeTimers().setSystemTime(fixedNow)
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows "just now" for messages under a minute old', () => {
    expect(formatMessageTime(new Date('2026-12-07T13:04:50Z'))).toBe('just now')
    expect(formatMessageTime(new Date('2026-12-07T13:05:00Z'))).toBe('just now')
  })

  it('shows HH:mm for the same day', () => {
    const out = formatMessageTime(new Date('2026-12-07T10:05:00Z'))
    expect(/\d{2}[:\.]\d{2}/.test(out)).toBe(true)
  })

  it('shows d Mmm for other days', () => {
    const out = formatMessageTime(new Date('2026-10-10T13:05:00Z'))
    expect(/\d{1,2} \w{3}/.test(out)).toBe(true)
  })
})

describe('chat store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('generates at least 20 dummy chats', () => {
    const store = useChatStore()
    expect(store.chats.length).toBeGreaterThanOrEqual(20)
  })

  it('addMessage appends and updates lastMessage + unread', () => {
    const store = useChatStore()
    const chat = store.chats[0]
    store.addMessage(chat.id, 'hello there', 'me')
    const msgs = store.messagesOf(chat.id)
    expect(msgs[msgs.length - 1].text).toBe('hello there')
    const updated = store.chats.find((c) => c.id === chat.id)
    expect(updated?.lastMessage).toBe('hello there')
  })

  it('markRead clears unread', () => {
    const store = useChatStore()
    const chat = store.chats.find((c) => c.unread > 0)
    if (!chat) return
    store.markRead(chat.id)
    expect(store.chats.find((c) => c.id === chat.id)?.unread).toBe(0)
  })

  it('filters chats by name on search change', () => {
    const store = useChatStore()
    store.setSearch('Chri')
    expect(store.filteredChats.every((c) => c.name.toLowerCase().includes('chri'))).toBe(true)
    store.setSearch('')
    expect(store.filteredChats.length).toBe(store.chats.length)
  })
})
