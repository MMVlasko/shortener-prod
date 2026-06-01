<template>
  <div class="register-container">
    <h2>Регистрация</h2>

    <form @submit.prevent="registerUser" class="register-form">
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

      <div class="form-group" :class="{ 'has-error': errors.email }">
        <label for="email">Email *</label>
        <input
            id="email"
            type="email"
            v-model="formData.email"
            placeholder="user@example.com"
            :disabled="isLoading"
            class="form-input"
        />
        <div v-if="errors.email" class="field-error">{{ errors.email }}</div>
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

      <div class="form-group" :class="{ 'has-error': errors.passwordConfirm }">
        <label for="passwordConfirm">Подтверждение пароля *</label>
        <input
            id="passwordConfirm"
            type="password"
            v-model="passwordConfirm"
            placeholder="Подтвердите пароль"
            :disabled="isLoading"
            class="form-input"
        />
        <div v-if="errors.passwordConfirm" class="field-error">{{ errors.passwordConfirm }}</div>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.first_name }">
        <label for="first_name">Имя (необязательно)</label>
        <input
            id="first_name"
            type="text"
            v-model="formData.first_name"
            placeholder="Введите имя"
            :disabled="isLoading"
            class="form-input"
        />
        <div v-if="errors.first_name" class="field-error">{{ errors.first_name }}</div>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.last_name }">
        <label for="last_name">Фамилия (необязательно)</label>
        <input
            id="last_name"
            type="text"
            v-model="formData.last_name"
            placeholder="Введите фамилию"
            :disabled="isLoading"
            class="form-input"
        />
        <div v-if="errors.last_name" class="field-error">{{ errors.last_name }}</div>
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
          <span v-if="!isLoading">Зарегистрироваться</span>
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
    </form>
  </div>
</template>


<script>
import { useRouter } from 'vue-router'

export default {
  name: 'RegisterForm',
  setup() {
    const router = useRouter()
    return { router }
  },
  data() {
    return {
      formData: {
        username: '',
        email: '',
        password: '',
        first_name: '',
        last_name: ''
      },
      passwordConfirm: '',
      isLoading: false,
      errors: {},
      nonFieldError: null,
      generalError: null
    }
  },
  computed: {
    isFormValid() {
      return this.formData.username &&
          this.formData.email &&
          this.formData.password &&
          this.passwordConfirm
    },

    isPasswordMatch() {
      return this.formData.password === this.passwordConfirm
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

    async registerUser() {
      this.errors = {}
      this.nonFieldError = null
      this.generalError = null

      if (!this.isPasswordMatch) {
        this.errors.passwordConfirm = 'Пароли не совпадают'
        return
      }

      this.isLoading = true

      try {
        const response = await fetch(`/api/users/register/`, {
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

            Object.keys(data).forEach(field => {
              if (field !== 'non_field_errors' && Array.isArray(data[field]) && data[field].length > 0) {
                this.errors[field] = data[field][0]
              }
            })
          } else {
            this.generalError = 'Ошибка при регистрации'
          }
          return
        }

        window.dispatchEvent(new CustomEvent('auth-change'))

        this.goToLogin()

      } catch (err) {
        this.generalError = `Ошибка соединения с сервером: ${err.message}`
      } finally {
        this.isLoading = false
      }
    },

    goToHome() {
      this.router.push('/')
    },

    goToLogin() {
      this.router.push('/login')
    }
  }
}
</script>


<style scoped src="../assets/Register.css"></style>