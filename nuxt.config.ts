// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  future: {
    compatibilityVersion: 4,
  },

  modules: [
    '@nuxt/ui',
    'nuxt-oidc-auth',
    'nuxt-lucide-icons',
  ],

  css: ['~/assets/css/main.css'],

  oidc: {
    defaultProvider: 'zitadel',
    providers: {
      zitadel: {
        clientId: '',
        redirectUri: 'http://localhost:3000/auth/zitadel/callback',
        baseUrl: '',
        audience: '',
        logoutRedirectUri: 'http://localhost:3000',
      },
    },
    middleware: {
      globalMiddlewareEnabled: true,
      customLoginPage: '/login',
    },
  },

  runtimeConfig: {
    databaseUrl: '',
    externalMembersApiUrl: '',
  },

  nitro: {
    experimental: {
      tasks: true,
    },
    scheduledTasks: {
      '0 */6 * * *': ['players:sync'],
    },
  },

  lucide: {
    namePrefix: 'Icon',
  },
})
