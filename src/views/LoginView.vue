<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useChatStore, titleCase } from '@/stores/chat'
import { useRouter } from 'vue-router'

const store = useChatStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')

// Form may only submit when both fields are filled.
const valid = computed(() => email.value.trim() !== '' && password.value.trim() !== '')

// Name = everything before '@' in title case, e.g. chris_evans -> Chris Evans
const nameFromEmail = computed(() => titleCase(email.value.trim().split('@')[0] || ''))

function handleLogin() {
  if (!valid.value) {
    error.value = 'Please fill in both email and password.'
    return
  }
  const isMen = Math.random() > 0.5
  const avatar = `https://randomuser.me/api/portraits/${isMen ? 'men' : 'women'}/${Math.floor(Math.random() * 100)}.jpg`
  const user = {
    id: 'me',
    email: email.value.trim(),
    name: nameFromEmail.value,
    avatar,
  }
  store.setUser(user)
  error.value = ''
  router.push('/chats')
}

// Clear the error as soon as the user starts typing again.
watch([email, password], () => {
  if (error.value) error.value = ''
})
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand">AnimeChat</div>
      <p class="hint">Sign in to start messaging</p>

      <sakuga-input
        :value="email"
        @input="email = $event.detail"
        type="email"
        placeholder="email@example.com"
        autocomplete="email"
      />
      <sakuga-input
        :value="password"
        @input="password = $event.detail"
        type="password"
        placeholder="Password"
        autocomplete="current-password"
      />

      <p class="error" v-if="error">{{ error }}</p>

      <sakuga-button
        :disabled="!valid"
        label="Log in"
        @click="handleLogin"
      />

      <p class="footer">Login always succeeds when both fields are filled.</p>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ac-bg);
  padding: 16px;
  box-sizing: border-box;
}
.login-card {
  width: 100%;
  max-width: 360px;
  padding: 40px 28px;
  background: var(--sk-card);
  border: 1px solid var(--ac-border);
  border-radius: 24px;
  box-shadow: var(--sk-alt);
  text-align: center;
  box-sizing: border-box;
}
.brand {
  font-weight: 800;
  font-size: 34px;
  letter-spacing: -0.5px;
  color: var(--sk-ink);
  margin-bottom: 6px;
}
.hint {
  color: var(--sk-dim);
  font-size: 15px;
  margin-bottom: 26px;
}
.error {
  color: var(--sk-acc);
  font-size: 13px;
  margin: 10px 0 6px;
}
.footer {
  color: var(--sk-dim);
  font-size: 13px;
  margin-top: 18px;
}
.sakuga-input, sakuga-input { margin: 0 0 14px; }
.sakuga-button, sakuga-button { margin-top: 6px; }
</style>
