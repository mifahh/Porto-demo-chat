import { defineStore } from 'pinia'

export type User = {
  id: string
  email: string
  name: string
  avatar: string
}

export type Message = {
  id: string
  chatId: string
  senderId: string // 'me' or a partner id
  text: string
  createdAt: Date
  read: boolean
}

export type Chat = {
  id: string
  userId: string
  name: string
  avatar: string
  unread: number
  lastMessage: string
  lastMessageAt: Date
}

const ME = 'me'

// ---------------------------------------------------------------------------
// Dummy data generation
// ---------------------------------------------------------------------------
const PORTRAITS: Array<{ sex: 'men' | 'women'; n: number }> = [
  { sex: 'men', n: 1 }, { sex: 'women', n: 4 }, { sex: 'men', n: 8 }, { sex: 'women', n: 11 },
  { sex: 'men', n: 14 }, { sex: 'women', n: 19 }, { sex: 'men', n: 22 }, { sex: 'women', n: 27 },
  { sex: 'men', n: 31 }, { sex: 'women', n: 36 }, { sex: 'men', n: 41 }, { sex: 'women', n: 44 },
  { sex: 'men', n: 48 }, { sex: 'women', n: 52 }, { sex: 'men', n: 56 }, { sex: 'women', n: 60 },
  { sex: 'men', n: 64 }, { sex: 'women', n: 69 }, { sex: 'men', n: 72 }, { sex: 'women', n: 77 },
  { sex: 'men', n: 81 }, { sex: 'women', n: 85 }, { sex: 'men', n: 90 }, { sex: 'women', n: 94 },
]

const NAMES = [
  'Chris Evans', 'Scarlett Johansson', 'Daniel Radcliffe', 'Emma Watson',
  'Robert Downey Jr', 'Brie Larson', 'Tom Holland', 'Zendaya',
  'Benedict Cumberbatch', 'Florence Pugh', 'Chris Hemsworth', 'Margot Robbie',
  'Idris Elba', 'Lupita Nyong`o', 'Henry Cavill', 'Anya Taylor-Joy',
  'Dev Patel', 'Awkwafina', 'Riz Ahmed', 'Gemma Chan',
  'Simu Liu', 'Keanu Reeves', 'Tessa Thompson', 'Oscar Isaac',
]

const STARTER_LINES = [
  "Hey, did you see the new episode last night?",
  "I'm heading out now, be there in ten.",
  "Can you send me that file when you get a chance?",
  "Dinner at 7 still works for you?",
  "I love the new profile picture!",
  "Are we still on for the weekend?",
  "Just finished my shift, finally free.",
  "Don't forget to call mom tomorrow.",
  "The coffee here is amazing, you should try it.",
  "Let me know when you're home safe.",
]

export function titleCase(s: string): string {
  return s
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
}

function addMinutes(date: Date, minutes: number) {
  const d = new Date(date)
  d.setMinutes(d.getMinutes() + minutes)
  return d
}

function generateChats(): { chats: Chat[]; messages: Record<string, Message[]> } {
  const now = new Date()
  const messages: Record<string, Message[]> = {}
  const chats = NAMES.map((name, i) => {
    const portrait = PORTRAITS[i % PORTRAITS.length]
    const avatar = `https://randomuser.me/api/portraits/${portrait.sex}/${portrait.n}.jpg`
    const id = `user-${i + 1}`
    const unread = i % 3 === 0 ? Math.floor(Math.random() * 5) + 1 : 0
    const chatMessages: Message[] = []
    const nMessages = 2 + (i % 4)
    for (let j = 0; j < nMessages; j++) {
      const createdAt = addMinutes(now, -(60 * (i + j + 1)) - j * 90)
      const message: Message = {
        id: `msg-${id}-${j}`,
        chatId: id,
        senderId: j % 2 === 0 ? id : ME,
        text: STARTER_LINES[(i + j) % STARTER_LINES.length],
        createdAt,
        read: false,
      }
      chatMessages.push(message)
    }
    messages[id] = chatMessages
    const last = chatMessages[chatMessages.length - 1]
    return {
      id,
      userId: id,
      name,
      avatar,
      unread,
      lastMessage: last ? last.text : 'Say hello!',
      lastMessageAt: last ? last.createdAt : now,
    }
  })
  return { chats, messages }
}

const { chats: INITIAL_CHATS, messages: INITIAL_MESSAGES } = generateChats()

// ---------------------------------------------------------------------------
// Time formatting (per spec)
// ---------------------------------------------------------------------------
export function formatMessageTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 60_000) return 'just now'
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' })
}

// ---------------------------------------------------------------------------
// Pinia store
// ---------------------------------------------------------------------------
export const useChatStore = defineStore('chat', {
  state: () => ({
    user: null as User | null,
    chats: INITIAL_CHATS,
    messages: INITIAL_MESSAGES,
    search: '',
  }),
  getters: {
    filteredChats: (state) => {
      const keyword = state.search.trim().toLowerCase()
      if (!keyword) return state.chats
      return state.chats.filter((c) => c.name.toLowerCase().includes(keyword))
    },
  },
  actions: {
    setUser(user: User) {
      this.user = user
    },
    logout() {
      this.user = null
    },
    setChats(chats: Chat[]) {
      this.chats = chats
    },
    setSearch(keyword: string) {
      this.search = keyword
    },
    messagesOf(chatId: string): Message[] {
      return this.messages[chatId] || []
    },
    addMessage(chatId: string, text: string, senderId: string) {
      if (!this.messages[chatId]) this.messages[chatId] = []
      const createdAt = new Date()
      const message: Message = {
        id: `msg-${chatId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        chatId,
        senderId,
        text,
        createdAt,
        read: senderId === ME,
      }
      this.messages[chatId].push(message)

      const chat = this.chats.find((c) => c.id === chatId)
      if (chat) {
        chat.lastMessage = text
        chat.lastMessageAt = createdAt
        if (senderId !== ME) chat.unread += 1
      }
    },
    markRead(chatId: string) {
      const chat = this.chats.find((c) => c.id === chatId)
      if (chat) chat.unread = 0
      const msgs = this.messages[chatId]
      if (msgs) {
        for (const m of msgs) m.read = true
      }
    },
    simulateReply(chatId: string) {
      const chat = this.chats.find((c) => c.id === chatId)
      if (!chat) return
      const replies = [
        "Got it, thanks!",
        "Sounds good.",
        "I'll check and let you know.",
        "Haha, true.",
        "On my way!",
        "Can we talk later?",
      ]
      const text = replies[Math.floor(Math.random() * replies.length)]
      setTimeout(() => {
        this.addMessage(chatId, text, chat.userId)
      }, 1600)
    },
  },
})
