<template>
  <div class="link-creator">
    <h2>Создать короткую ссылку</h2>

    <div class="input-group">
      <input
          type="url"
          v-model="originalUrl"
          placeholder="https://example.com"
          :disabled="isLoading"
          @keyup.enter="createShortLink"
          class="url-input"
          :class="{ 'error-input': error }"
      />
      <button
          @click="createShortLink"
          :disabled="isLoading"
          class="create-button"
      >
        <span v-if="!isLoading">Создать</span>
        <span v-else class="spinner"></span>
      </button>
    </div>

    <div v-if="responseData" class="result-container">
      <div v-if="responseData.error" class="error-message">
        {{ responseData.error }}
      </div>

      <div v-else-if="responseData.short" class="result">
        <p>Короткая ссылка создана:</p>
        <div class="link-section">
          <a
              :href="fullShortUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="short-link"
          >
            {{ fullShortUrl }}
          </a>
          <button @click="copyToClipboard" class="copy-button">
            Копировать
          </button>
        </div>

        <div class="qr-section">
          <p>QR-код для ссылки:</p>

          <div class="qr-image-container">
            <img
                :src="activeQrUrl"
                alt="QR-код для ссылки"
                class="qr-image"
                @error="handleQrError"
                :key="qrImageKey"
            >
          </div>

          <div class="qr-size-control">
            <div class="size-input-group">
              <input
                  type="number"
                  v-model="pendingQrSize"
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
      </div>
    </div>
  </div>
</template>


<script>
export default {
  name: 'LinkCreator',
  data() {
    return {
      originalUrl: '',
      responseData: null,
      isLoading: false,
      isQrLoading: false,
      activeQrSize: null,
      pendingQrSize: 10,
      qrError: false,
      qrImageKey: 0
    }
  },
  computed: {
    fullShortUrl() {
      return this.responseData?.short ? `${window.location.origin}/${this.responseData.short}` : ''
    },

    activeQrUrl() {
      if (!this.responseData?.short) return null
      let url = `/api/links/qrcode/${this.responseData.short}`
      if (this.activeQrSize !== null) {
        url += `?size=${this.activeQrSize}`
      }
      return url
    },

    activeQrDownloadUrl() {
      if (!this.responseData?.short) return '#'
      let url = `/api/links/qrcode/${this.responseData.short}`
      if (this.activeQrSize !== null) {
        url += `?size=${this.activeQrSize}`
      }
      return url
    },

    isValidPendingSize() {
      const size = parseInt(this.pendingQrSize)
      return !isNaN(size) && size > 0 && size <= 30
    }
  },
  methods: {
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

    async createShortLink() {
      this.isLoading = true
      this.responseData = null
      this.qrError = false

      try {
        const csrfToken = this.getCSRFToken()
        const headers = {
          'Content-Type': 'application/json',
        }

        if (csrfToken) {
          headers['X-CSRFToken'] = csrfToken
          headers['X-CSRFTOKEN'] = csrfToken
        }

        const response = await fetch(`/api/links/create/`, {
          method: 'POST',
          credentials: 'include',
          headers: headers,
          body: JSON.stringify({
            original: this.originalUrl
          })
        })

        const data = await response.json()

        if (!response.ok) {
          this.responseData = { error: data.error || 'Ошибка при создании ссылки' }
        } else {
          this.responseData = data
        }

      } catch (err) {
        this.responseData = {
          error: `Ошибка соединения с сервером: ${err.message}`
        }
      } finally {
        this.isLoading = false
      }
    },

    async updateQrSize() {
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

    async copyToClipboard() {
      if (!this.fullShortUrl) return
      try {
        await navigator.clipboard.writeText(this.fullShortUrl)
        alert('Ссылка скопирована в буфер обмена!')
      } catch (err) {
        const textarea = document.createElement('textarea')
        textarea.value = this.fullShortUrl
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        alert('Ссылка скопирована в буфер обмена!')
      }
    }
  },
  watch: {
    'responseData.short': function(newShort, oldShort) {
      if (newShort !== oldShort) {
        this.qrError = false
        this.activeQrSize = null
        this.pendingQrSize = 10
        this.qrImageKey++
      }
    }
  }
}
</script>


<style scoped src="../assets/LinkCreator.css"></style>