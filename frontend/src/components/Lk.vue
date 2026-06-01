<template>
  <div class="profile-container">
    <h2>Личный кабинет</h2>

    <div v-if="profile" class="profile-section">
      <h3>Профиль пользователя</h3>
      <div class="profile-info">
        <div class="info-row">
          <span class="info-label">Имя пользователя:</span>
          <span class="info-value">{{ profile.username }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Email:</span>
          <span class="info-value">{{ profile.email }}</span>
        </div>
        <div v-if="profile.first_name" class="info-row">
          <span class="info-label">Имя:</span>
          <span class="info-value">{{ profile.first_name }}</span>
        </div>
        <div v-if="profile.last_name" class="info-row">
          <span class="info-label">Фамилия:</span>
          <span class="info-value">{{ profile.last_name }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Дата регистрации:</span>
          <span class="info-value">{{ formatDate(profile.date_joined) }}</span>
        </div>
      </div>

      <div class="profile-actions">
        <button @click="goToEditProfile" class="edit-button">
          Редактировать профиль
        </button>
        <button
            @click="deleteProfile"
            class="delete-profile-button"
            :disabled="isDeletingProfile"
        >
          <span v-if="!isDeletingProfile">Удалить профиль</span>
          <span v-else class="spinner small"></span>
        </button>
      </div>
    </div>

    <div class="links-section">
      <h3>Мои ссылки</h3>

      <div class="search-controls">
        <div class="search-inputs">
          <input
              type="text"
              v-model="searchQuery"
              placeholder="По оригинальному URL"
              class="search-input"
              :disabled="isLoading"
              @keyup.enter="performSearch"
          />
          <button
              @click="performSearch"
              class="search-button"
              :disabled="isLoading"
          >
            <span v-if="!isLoading">Поиск</span>
            <span v-else class="spinner small"></span>
          </button>
          <button
              v-if="isSearchActive"
              @click="clearSearch"
              class="clear-button"
              :disabled="isLoading"
          >
            Сбросить
          </button>
        </div>
      </div>

      <div class="pagination-controls">
        <div class="pagination-inputs">
          <label>
            Показать
            <input
                type="number"
                v-model.number="limit"
                min="1"
                max="100"
                class="pagination-input"
                :disabled="isLoading"
                @change="refreshLinks"
            />
          </label>
          <label>
            ссылок начиная с
            <input
                type="number"
                v-model.number="offset"
                min="0"
                class="pagination-input"
                :disabled="isLoading"
                @change="refreshLinks"
            />
          </label>
          <button
              @click="refreshLinks"
              class="update-button"
              :disabled="isLoading"
          >
            <span v-if="!isLoading">Обновить</span>
            <span v-else class="spinner small"></span>
          </button>
        </div>
      </div>

      <div v-if="linksData" class="table-container">
        <table class="links-table">
          <thead>
          <tr>
            <th>№</th>
            <th>Короткая ссылка</th>
            <th>Оригинальная ссылка</th>
            <th>Переходы</th>
            <th>Создана</th>
            <th>Обновлена</th>
            <th colspan="2">Действия</th>
          </tr>
          </thead>
          <tbody>
          <tr v-for="(link, index) in linksData.results" :key="link.short">
            <td>{{ getRowNumber(index) }}</td>
            <td>
              <a
                  :href="getFullShortUrl(link.short)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="link-cell"
              >
                {{ getFullShortUrl(link.short) }}
              </a>
            </td>
            <td>
              <a
                  :href="link.original"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="link-cell"
              >
                {{ truncateUrl(link.original) }}
              </a>
            </td>
            <td class="clicks-cell">{{ link.clicks }}</td>
            <td>{{ formatDate(link.created_at) }}</td>
            <td>{{ formatDate(link.updated_at) }}</td>
            <td>
              <button
                  @click="goToLinkDetails(link.short)"
                  class="details-button"
                  title="Подробная информация о ссылке"
              >
                Подробнее
              </button>
            </td>
            <td>
              <button
                  @click="deleteLink(link.short)"
                  class="delete-button"
                  :disabled="isDeleting[link.short]"
                  title="Удалить ссылку"
              >
                <span v-if="!isDeleting[link.short]">Удалить</span>
                <span v-else class="spinner small"></span>
              </button>
            </td>
          </tr>
          <tr v-if="linksData.results.length === 0">
            <td colspan="8" class="empty-table">У вас пока нет ссылок</td>
          </tr>
          </tbody>
        </table>

        <div v-if="linksData.count > 0" class="pagination-info">
          Показано {{ linksData.results.length }} из {{ linksData.count }} ссылок
          <span v-if="isSearchActive" class="search-info">(результаты поиска: "{{ searchQuery }}")</span>
        </div>

        <div v-if="linksData.count > limit" class="pagination-nav">
          <button
              @click="prevPage"
              :disabled="offset === 0 || isLoading"
              class="page-button"
          >
            ← Предыдущая
          </button>
          <span class="page-info">
            Страница {{ currentPage }} из {{ totalPages }}
          </span>
          <button
              @click="nextPage"
              :disabled="offset + limit >= linksData.count || isLoading"
              class="page-button"
          >
            Следующая →
          </button>
        </div>
      </div>
    </div>
  </div>
</template>


<script>
export default {
  name: 'ProfileView',
  data() {
    return {
      profile: null,
      linksData: null,
      isLoading: false,
      isDeleting: {},
      isDeletingProfile: false,
      limit: 10,
      offset: 0,
      searchQuery: '',
      isSearchActive: false
    }
  },
  computed: {
    currentPage() {
      return Math.floor(this.offset / this.limit) + 1
    },
    totalPages() {
      return this.linksData ? Math.ceil(this.linksData.count / this.limit) : 1
    }
  },
  mounted() {
    this.loadProfile()
    this.loadLinks()
  },
  methods: {
    async loadProfile() {
      try {
        const response = await fetch(`/api/users/profile/`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          }
        })

        if (response.ok) {
          this.profile = await response.json()
        }
      } catch (err) {
      }
    },

    async deleteProfile() {
      if (!confirm('Вы уверены, что хотите удалить свой профиль? Это действие необратимо и удалит все ваши ссылки.')) {
        return
      }

      this.isDeletingProfile = true

      try {
        const csrfToken = this.getCSRFToken()
        const headers = {
          'Content-Type': 'application/json',
        }

        if (csrfToken) {
          headers['X-CSRFToken'] = csrfToken
        }

        const response = await fetch(`/api/users/profile/`, {
          method: 'DELETE',
          credentials: 'include',
          headers: headers
        })

        if (response.ok) {
          document.cookie.split(';').forEach(cookie => {
            document.cookie = cookie
                .replace(/^ +/, '')
                .replace(/=.*/, `=; expires=${new Date(0).toUTCString()}; path=/`);
          });

          this.$router.push('/')
        } else {
          const errorText = await response.text()
          alert('Не удалось удалить профиль')
        }
      } catch (err) {
        alert('Ошибка соединения при удалении профиля')
      } finally {
        this.isDeletingProfile = false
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

    async loadLinks() {
  console.log('=== loadLinks START ===')
  this.isLoading = true
  this.isSearchActive = false

  try {
    const url = `/api/links/get/?limit=${this.limit}&offset=${this.offset}`

    console.log('Fetching URL:', url)

    const response = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    console.log('Response status:', response.status)
    console.log('Response ok?', response.ok)

    if (response.ok) {
      const data = await response.json()
      console.log('Parsed data:', data)
      console.log('Data type:', typeof data)
      console.log('Data results:', data?.results)

      // ПРЯМОЕ ПРИСВАИВАНИЕ
      this.linksData = data

      console.log('After assignment, this.linksData =', this.linksData)
      console.log('this.linksData.results =', this.linksData?.results)
    } else {
      console.error('Response not OK:', response.status)
      const errorText = await response.text()
      console.error('Error body:', errorText)
    }
  } catch (err) {
    console.error('Fetch error:', err)
  } finally {
    this.isLoading = false
    console.log('=== loadLinks END ===')
    console.log('Final this.linksData:', this.linksData)
  }
},

    async searchLinks() {
      if (!this.searchQuery.trim()) {
        this.loadLinks()
        return
      }

      this.isLoading = true
      this.isSearchActive = true

      try {
        const url = `/api/links/search/${encodeURIComponent(this.searchQuery)}?limit=${this.limit}&offset=${this.offset}`

        const response = await fetch(url, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          }
        })

        if (response.ok) {
          this.linksData = await response.json()
        }
      } catch (err) {
      } finally {
        this.isLoading = false
      }
    },

    async deleteLink(short) {
      if (!confirm('Вы уверены, что хотите удалить эту ссылку?')) {
        return
      }

      this.isDeleting[short] = true
      this.isDeleting = { ...this.isDeleting }

      try {
        const url = `/api/links/delete/${short}`

        const response = await fetch(url, {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          }
        })

        if (response.ok) {
          this.linksData.results = this.linksData.results.filter(link => link.short !== short)
          this.linksData.count -= 1

          if (this.linksData.results.length === 0 && this.offset > 0) {
            this.offset = Math.max(0, this.offset - this.limit)
            this.refreshLinks()
          }
        } else {
          const errorText = await response.text()
          alert('Не удалось удалить ссылку')
        }
      } catch (err) {
        alert('Ошибка соединения при удалении')
      } finally {
        delete this.isDeleting[short]
        this.isDeleting = { ...this.isDeleting }
      }
    },

    performSearch() {
      this.offset = 0
      this.searchLinks()
    },

    clearSearch() {
      this.searchQuery = ''
      this.isSearchActive = false
      this.offset = 0
      this.loadLinks()
    },

    refreshLinks() {
      if (this.isSearchActive && this.searchQuery.trim()) {
        this.searchLinks()
      } else {
        this.isSearchActive = false
        this.loadLinks()
      }
    },

    nextPage() {
      if (this.offset + this.limit < this.linksData.count) {
        this.offset += this.limit
        this.refreshLinks()
      }
    },

    prevPage() {
      if (this.offset - this.limit >= 0) {
        this.offset -= this.limit
        this.refreshLinks()
      }
    },

    formatDate(dateString) {
      if (!dateString) return '-'
      const date = new Date(dateString)
      return new Intl.DateTimeFormat('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date)
    },

    getFullShortUrl(short) {
      return `${window.location.origin}/${short}`
    },

    getRowNumber(index) {
      return this.offset + index + 1
    },

    truncateUrl(url) {
      if (url.length > 50) {
        return url.substring(0, 47) + '...'
      }
      return url
    },

    goToEditProfile() {
      this.$router.push('/edit-profile')
    },

    goToLinkDetails(short) {
      this.$router.push(`/link/${short}`)
    }
  }
}
</script>


<style scoped src="../assets/Lk.css"></style>