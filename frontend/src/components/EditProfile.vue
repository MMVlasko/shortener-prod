<template>
  <div class="edit-profile-container">
    <h2>Редактирование профиля</h2>

    <form @submit.prevent="updateProfile" class="edit-profile-form">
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
        <div class="hint-text">Можно изменить</div>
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

      <div class="form-group" :class="{ 'has-error': errors.first_name }">
        <label for="first_name">Имя</label>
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
        <label for="last_name">Фамилия</label>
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
          <span v-if="!isLoading">Сохранить изменения</span>
          <span v-else class="spinner"></span>
        </button>

        <button
            type="button"
            @click="goToLk"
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
  name: 'EditProfileForm',
  setup() {
    const router = useRouter()
    return { router }
  },
  data() {
    return {
      formData: {
        username: '',
        email: '',
        first_name: '',
        last_name: ''
      },
      isLoading: false,
      errors: {},
      nonFieldError: null,
      generalError: null
    }
  },
  computed: {
    isFormValid() {
      return this.formData.username && this.formData.email
    }
  },
  mounted() {
    this.loadProfile()
  },
  methods: {
    async loadProfile() {
      this.isLoading = true

      try {
        const response = await fetch(`/api/users/profile/`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          }
        })

        if (response.ok) {
          const data = await response.json()
          this.formData = {
            username: data.username || '',
            email: data.email || '',
            first_name: data.first_name || '',
            last_name: data.last_name || ''
          }
        } else {
          this.generalError = 'Ошибка загрузки профиля'
        }
      } catch (err) {
        this.generalError = `Ошибка соединения с сервером: ${err.message}`
      } finally {
        this.isLoading = false
      }
    },

    getCSRFToken() {
      const cookies = document.cookie.split(';')
      for (let cookie of cookies) {
        const [name, value] = cookie.trim().split('=')
        if (name === 'csrftoken' || name === 'csrfToken' || name === 'CSRFTOKEN') {
          return value
        }
      }
      return null
    },

    async updateProfile() {
      this.errors = {}
      this.nonFieldError = null
      this.generalError = null

      this.isLoading = true

      try {
        const csrfToken = this.getCSRFToken()
        const headers = {
          'Content-Type': 'application/json',
        }

        if (csrfToken) {
          headers['X-CSRFToken'] = csrfToken
          headers['X-CSRFTOKEN'] = csrfToken
        }

        const response = await fetch(`/api/users/profile/`, {
          method: 'PUT',
          credentials: 'include',
          headers: headers,
          body: JSON.stringify(this.formData)
        })

        const data = await response.json()

        if (!response.ok) {
          if (data && typeof data === 'object') {
            // Обработка non_field_errors
            if (data.non_field_errors && Array.isArray(data.non_field_errors)) {
              this.nonFieldError = data.non_field_errors[0]
            }

            Object.keys(data).forEach(field => {
              if (field !== 'non_field_errors' && Array.isArray(data[field]) && data[field].length > 0) {
                this.errors[field] = data[field][0]
              }
            })
          } else {
            this.generalError = 'Ошибка при обновлении профиля'
          }
          return
        }

        this.goToLk()

      } catch (err) {
        this.generalError = `Ошибка соединения с сервером: ${err.message}`
      } finally {
        this.isLoading = false
      }
    },

    goToLk() {
      this.router.push('/lk')
    }
  }
}
</script>


<style scoped src="../assets/EditProfile.css"></style>