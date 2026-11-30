export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  // Override with NUXT_GOOGLE_SERVICE_ACCOUNT_EMAIL, NUXT_GOOGLE_PRIVATE_KEY, ... (see .env.example)
  runtimeConfig: {
    appPassword: '',
    googleServiceAccountEmail: '',
    googlePrivateKey: '',
    googleSheetId: '',
    public: { currency: 'USD' }
  }
})
