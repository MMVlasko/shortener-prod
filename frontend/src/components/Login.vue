<template>
  <div class="login-container">
    <h2>Вход в систему</h2>

    <form @submit.prevent="loginUser" class="login-form">
      <div class="form-group" :class="{ 'has-error': errors.username }">
        <label for="username">Имя пользователя *</label>
        <input
            id="username"
            type="text"
            v-model="formData.username"
            placeholder="Введите имя пользователя"
            :disabled="isLoading"
            class="form-input"
        />
        <div v-if="errors.username" class="field-error">{{ errors.username }}</div>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.password }">
        <label for="password">Пароль *</label>
        <input
            id="password"
            type="password"
            v-model="formData.password"
            placeholder="Введите пароль"
            :disabled="isLoading"
            class="form-input"
        />
        <div v-if="errors.password" class="field-error">{{ errors.password }}</div>
      </div>

      <div v-if="nonFieldError" class="error-message">
        {{ nonFieldError }}
      </div>

      <div v-if="generalError" class="error-message">
        {{ generalError }}
      </div>

      <div class="button-group">
        <button
            type="submit"
            :disabled="isLoading || !isFormValid"
            class="submit-button"
        >
          <span v-if="!isLoading">Войти</span>
          <span v-else class="spinner"></span>
        </button>

        <button
            type="button"
            @click="goToHome"
            class="cancel-button"
            :disabled="isLoading"
        >
          Отмена
        </button>
      </div>

      <div class="register-link">
        Нет аккаунта?
        <button @click="goToRegister" class="link-button">
          Зарегистрироваться
        </button>
      </div>
    </form>
  </div>
</template>


<script>
import { useRouter } from 'vue-router'

export default {
  name: 'LoginForm',
  setup() {
    const router = useRouter()
    return { router }
  },
  data() {
    return {
      formData: {
        username: '',
        password: ''
      },
      isLoading: false,
      errors: {},
      nonFieldError: null,
      generalError: null
    }
  },
  computed: {
    isFormValid() {
      return this.formData.username && this.formData.password
    }
  },
  methods: {
    checkAuthCookie() {
      return document.cookie.split(';').some(cookie =>
          cookie.trim().startsWith('sessionid=') ||
          cookie.trim().startsWith('csrftoken=') ||
          cookie.includes('session')
      )
    },

    async loginUser() {
      this.errors = {}
      this.nonFieldError = null
      this.generalError = null

      this.isLoading = true

      try {
        const response = await fetch(`/api/users/login/`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(this.formData)
        })

        const data = await response.json()

        if (!response.ok) {
          if (data && typeof data === 'object') {
            if (data.non_field_errors && Array.isArray(data.non_field_errors)) {
              this.nonFieldError = data.non_field_errors[0]
            }

            // Обработка ошибок по полям
            Object.keys(data).forEach(field => {
              if (Array.isArray(data[field]) && data[field].length > 0) {
                this.errors[field] = data[field][0]
              }
            })
          } else {
            this.generalError = 'Ошибка при входе в систему'
          }
          return
        }

        window.dispatchEvent(new CustomEvent('auth-change'))

        this.goToHome()

      } catch (err) {
        this.generalError = `Ошибка соединения с сервером: ${err.message}`
      } finally {
        this.isLoading = false
      }
    },

    goToHome() {
      this.router.push('/')
    },

    goToRegister() {
      this.router.push('/register')
    }
  }
}
</script>


<style  src="../assets/Login.css"></style>