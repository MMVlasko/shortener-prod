<script setup>
import { useRoute, useRouter } from 'vue-router'
import { computed, ref, onMounted, watch } from 'vue'

const route = useRoute()
const router = useRouter()

const checkAuthCookie = () => {
  const cookies = document.cookie.split(';')
  const hasAuthCookie = cookies.some(cookie =>
      cookie.trim().startsWith('sessionid=') ||
      cookie.trim().startsWith('csrftoken=') ||
      cookie.includes('session')
  )
  return hasAuthCookie
}

const isAuthenticated = ref(checkAuthCookie())

const updateAuthStatus = () => {
  isAuthenticated.value = checkAuthCookie()
}

const deleteCookie = (name) => {
  document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
}

const deleteAllCookies = () => {
  const cookies = document.cookie.split(';')
  for (let cookie of cookies) {
    const eqPos = cookie.indexOf('=')
    const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim()
    deleteCookie(name)
  }
}

const handleLogout = async () => {
  try {
    const response = await fetch('/api/users/logout/', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (response.ok) {

      deleteAllCookies()

      updateAuthStatus()

      window.dispatchEvent(new CustomEvent('auth-change'))

      router.push('/')
    }
  } catch (err) {
  }
}

const leftButtons = computed(() => {
  const buttons = []

  if (isAuthenticated.value) {

    switch (route.path) {
      case '/':
        buttons.push(
            { label: 'Личный кабинет', action: () => router.push('/lk'), variant: 'primary' },
            { label: 'Выйти', action: handleLogout, variant: 'danger' }
        )
        break
      case '/lk':
        buttons.push(
            { label: 'На главную', action: () => router.push('/'), variant: 'primary' },
            { label: 'Выйти', action: handleLogout, variant: 'danger' }
        )
        break

      default:
        if (!route.path.startsWith('/admin')) {
          buttons.push(
              { label: 'На главную', action: () => router.push('/'), variant: 'primary' },
              { label: 'Личный кабинет', action: () => router.push('/lk'), variant: 'primary' },
              { label: 'Выйти', action: handleLogout, variant: 'danger' }
          )
        }
    }
  } else {

    switch (route.path) {
      case '/':
        buttons.push(
            { label: 'Регистрация', action: () => router.push('/register'), variant: 'primary' },
            { label: 'Вход', action: () => router.push('/login'), variant: 'secondary' }
        )
        break

      case '/login':
        buttons.push(
            { label: 'На главную', action: () => router.push('/'), variant: 'secondary' }
        )
        break

      case '/register':
        buttons.push(
            { label: 'На главную', action: () => router.push('/'), variant: 'secondary' }
        )
        break

      default:
        if (!route.path.startsWith('/admin')) {
          buttons.push(
              { label: 'На главную', action: () => router.push('/'), variant: 'secondary' }
          )
        }
    }
  }

  return buttons
})

const getButtonClass = (variant) => {
  const baseClass = 'nav-button'
  const variantClasses = {
    primary: 'button-primary',
    secondary: 'button-secondary',
    danger: 'button-danger'
  }
  return `${baseClass} ${variantClasses[variant] || variantClasses.secondary}`
}

// Проверяем при монтировании
onMounted(() => {
  updateAuthStatus()

  const cookieCheckInterval = setInterval(() => {
    const currentAuth = checkAuthCookie()
    if (currentAuth !== isAuthenticated.value) {
      isAuthenticated.value = currentAuth
    }
  }, 1000)

  onMounted(() => {
    return () => {
      clearInterval(cookieCheckInterval)
    }
  })
})

watch(() => route.path, () => {
  updateAuthStatus()
})

if (typeof window !== 'undefined') {
  window.addEventListener('auth-change', updateAuthStatus)
}

onMounted(() => {
  return () => {
    window.removeEventListener('auth-change', updateAuthStatus)
  }
})
</script>


<template>
  <header class="header-footer header">
    <div class="left-section">
      <button
          v-for="(button, index) in leftButtons"
          :key="index"
          @click="button.action"
          :class="getButtonClass(button.variant)"
      >
        {{ button.label }}
      </button>
    </div>

    <div class="right-section">
      <b>SHORTENER</b>
    </div>
  </header>

  <main>
    <router-view />
  </main>

  <footer class="header-footer footer">
    Shortener powered by Vlasko, Frolov & Nikolsky © 2026
  </footer>
</template>


<style scoped src="./assets/App.css"></style>