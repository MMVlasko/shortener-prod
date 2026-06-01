<template>
  <div class="link-detail-container">
    <div v-if="isLoading" class="loading">
      <div class="spinner"></div>
      <p>Загрузка...</p>
    </div>

    <div v-else-if="error" class="error-message">
      {{ error }}
    </div>

    <div v-else-if="linkData" class="link-detail">
      <h2>Информация о ссылке</h2>

      <div class="link-info-section">
        <h3>Детали ссылки</h3>

        <div class="info-row">
          <span class="info-label">Короткая ссылка:</span>
          <a
              :href="getFullShortUrl(linkData.short)"
              target="_blank"
              rel="noopener noreferrer"
              class="info-value link"
          >
            {{ getFullShortUrl(linkData.short) }}
          </a>
        </div>

        <div class="edit-row">
          <span class="info-label">Оригинальная ссылка:</span>
          <div class="edit-group">
            <input
                type="url"
                v-model="editedOriginal"
                placeholder="Введите URL"
                :disabled="isUpdating"
                class="edit-input"
                :class="{ 'error-input': updateError }"
            />
            <button
                @click="updateOriginal"
                :disabled="isUpdating || !editedOriginal"
                class="update-button"
            >
              <span v-if="!isUpdating">Изменить</span>
              <span v-else class="spinner small"></span>
            </button>
          </div>
        </div>
        <div v-if="updateError" class="field-error">{{ updateError }}</div>

        <div class="info-row">
          <span class="info-label">Дата создания:</span>
          <span class="info-value">{{ formatDate(linkData.created_at) }}</span>
        </div>

        <div class="info-row">
          <span class="info-label">Дата обновления:</span>
          <span class="info-value">{{ formatDate(linkData.updated_at) }}</span>
        </div>
      </div>

      <div class="qr-section">
        <h3>QR-код</h3>

        <div class="qr-image-container">
          <img
              :src="activeQrUrl"
              alt="QR-код для ссылки"
              class="qr-image"
              @error="handleQrError"
              :key="qrImageKey"
          />
        </div>

        <div class="qr-size-control">
          <div class="size-input-group">
            <input
                type="number"
                v-model.number="pendingQrSize"
                min="1"
                max="30"
                step="1"
                placeholder="Размер"
                class="size-input"
                :disabled="isQrLoading"
            />
            <button
                @click="updateQrSize"
                :disabled="isQrLoading || !isValidPendingSize"
                class="size-button"
            >
              <span v-if="!isQrLoading">Изменить размер</span>
              <span v-else class="spinner small"></span>
            </button>
          </div>
          <p class="size-hint">Минимум 1, максимум 30</p>
        </div>

        <div class="download-section">
          <a
              :href="activeQrDownloadUrl"
              download="qrcode.png"
              class="download-button"
              :disabled="isQrLoading"
          >
            Скачать QR-код
          </a>
        </div>
      </div>

      <div class="visits-section">
        <h3>История переходов</h3>

        <div class="pagination-controls">
          <div class="pagination-inputs">
            <label>
              Показать
              <input
                  type="number"
                  v-model.number="visitsLimit"
                  min="1"
                  max="100"
                  class="pagination-input"
                  :disabled="visitsLoading"
                  @change="loadVisits"
              />
            </label>
            <label>
              записей начиная с
              <input
                  type="number"
                  v-model.number="visitsOffset"
                  min="0"
                  class="pagination-input"
                  :disabled="visitsLoading"
                  @change="loadVisits"
              />
            </label>
            <button
                @click="loadVisits"
                class="update-button"
                :disabled="visitsLoading"
            >
              <span v-if="!visitsLoading">Обновить</span>
              <span v-else class="spinner small"></span>
            </button>
          </div>
        </div>

        <div v-if="visitsData" class="table-container">
          <table class="visits-table">
            <thead>
            <tr>
              <th>№</th>
              <th>Браузер</th>
              <th>Дата и время</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="(visit, index) in visitsData.results" :key="visit.id">
              <td>{{ getVisitRowNumber(index) }}</td>
              <td class="browser-cell">{{ truncateBrowser(visit.browser) }}</td>
              <td>{{ formatDateTime(visit.datetime) }}</td>
            </tr>
            <tr v-if="visitsData.results.length === 0">
              <td colspan="3" class="empty-table">Нет переходов по ссылке</td>
            </tr>
            </tbody>
          </table>

          <div v-if="visitsData.count > 0" class="pagination-info">
            Показано {{ visitsData.results.length }} из {{ visitsData.count }} записей
          </div>

          <div v-if="visitsData.count > visitsLimit" class="pagination-nav">
            <button
                @click="prevVisitsPage"
                :disabled="visitsOffset === 0 || visitsLoading"
                class="page-button"
            >
              ← Предыдущая
            </button>
            <span class="page-info">
              Страница {{ visitsCurrentPage }} из {{ visitsTotalPages }}
            </span>
            <button
                @click="nextVisitsPage"
                :disabled="visitsOffset + visitsLimit >= visitsData.count || visitsLoading"
                class="page-button"
            >
              Следующая →
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


<script>
export default {
  name: 'LinkDetailView',
  data() {
    return {
      linkData: null,
      editedOriginal: '',
      isLoading: true,
      isUpdating: false,
      error: null,
      updateError: null,


      isQrLoading: false,
      activeQrSize: null,
      pendingQrSize: 10,
      qrError: false,
      qrImageKey: 0,


      visitsData: null,
      visitsLoading: false,
      visitsLimit: 10,
      visitsOffset: 0
    }
  },
  computed: {
    short() {
      return this.$route.params.short
    },

    fullShortUrl() {
      return this.linkData ? `${window.location.origin}/${this.linkData.short}` : ''
    },

    activeQrUrl() {
      if (!this.linkData?.short) return null
      let url = `/api/links/qrcode/${this.linkData.short}`
      if (this.activeQrSize !== null) {
        url += `?size=${this.activeQrSize}`
      }
      return url
    },

    activeQrDownloadUrl() {
      if (!this.linkData?.short) return '#'
      let url = `/api/links/qrcode/${this.linkData.short}`
      if (this.activeQrSize !== null) {
        url += `?size=${this.activeQrSize}`
      }
      return url
    },

    isValidPendingSize() {
      const size = parseInt(this.pendingQrSize)
      return !isNaN(size) && size > 0 && size <= 30
    },

    visitsCurrentPage() {
      return Math.floor(this.visitsOffset / this.visitsLimit) + 1
    },
    visitsTotalPages() {
      return this.visitsData ? Math.ceil(this.visitsData.count / this.visitsLimit) : 1
    }
  },
  mounted() {
    this.loadLinkData()
    this.loadVisits()
  },
  methods: {
    async loadLinkData() {
      this.isLoading = true
      this.error = null

      try {
        const response = await fetch(`/api/links/get/${this.short}`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          }
        })

        if (response.ok) {
          this.linkData = await response.json()
          this.editedOriginal = this.linkData.original
        } else if (response.status === 404) {
          this.error = 'Ссылка не найдена'
        } else {
          this.error = 'Ошибка загрузки данных'
        }
      } catch (err) {
        this.error = 'Ошибка соединения с сервером'
      } finally {
        this.isLoading = false
      }
    },

    async updateOriginal() {
      this.updateError = null
      this.isUpdating = true

      try {
        const csrfToken = this.getCSRFToken()
        const headers = {
          'Content-Type': 'application/json',
        }

        if (csrfToken) {
          headers['X-CSRFToken'] = csrfToken
        }

        const response = await fetch(`/api/links/update/${this.short}`, {
          method: 'PUT',
          credentials: 'include',
          headers: headers,
          body: JSON.stringify({
            original: this.editedOriginal
          })
        })

        const data = await response.json()

        if (response.ok) {
          this.linkData = data
          this.editedOriginal = data.original
        } else {
          this.updateError = data.error || 'Ошибка при обновлении'
        }
      } catch (err) {
        this.updateError = 'Ошибка соединения с сервером'
      } finally {
        this.isUpdating = false
      }
    },

    async loadVisits() {
      this.visitsLoading = true

      try {
        const url = `/api/links/get-visits/${this.short}?limit=${this.limit}&offset=${this.offset}`

        const response = await fetch(url, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          }
        })

        if (response.ok) {
          this.visitsData = await response.json()
        }
      } catch (err) {
      } finally {
        this.visitsLoading = false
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

    updateQrSize() {
      if (!this.isValidPendingSize) return
      this.isQrLoading = true
      this.qrError = false
      this.activeQrSize = parseInt(this.pendingQrSize)
      this.qrImageKey++
      setTimeout(() => {
        this.isQrLoading = false
      }, 300)
    },

    handleQrError() {
      this.qrError = true
    },

    nextVisitsPage() {
      if (this.visitsOffset + this.visitsLimit < this.visitsData.count) {
        this.visitsOffset += this.visitsLimit
        this.loadVisits()
      }
    },

    prevVisitsPage() {
      if (this.visitsOffset - this.visitsLimit >= 0) {
        this.visitsOffset -= this.visitsLimit
        this.loadVisits()
      }
    },

    getVisitRowNumber(index) {
      return this.visitsOffset + index + 1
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

    formatDateTime(dateString) {
      if (!dateString) return '-'
      const date = new Date(dateString)
      return new Intl.DateTimeFormat('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).format(date)
    },

    getFullShortUrl(short) {
      return `${window.location.origin}/${short}`
    },

    truncateBrowser(browser) {
      if (browser && browser.length > 100) {
        return browser.substring(0, 97) + '...'
      }
      return browser || 'Неизвестно'
    }
  }
}
</script>

<style scoped src="../assets/Link.css">

</style>