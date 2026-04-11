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
        clientId: process.env.NUXT_OIDC_PROVIDERS_ZITADEL_CLIENT_ID || '',
        clientSecret: '',
        redirectUri: 'http://localhost:3000/auth/zitadel/callback',
        baseUrl: process.env.NUXT_OIDC_PROVIDERS_ZITADEL_BASE_URL || '',
        audience: process.env.NUXT_OIDC_PROVIDERS_ZITADEL_AUDIENCE || '',
        logoutRedirectUri: 'http://localhost:3000',
      },
    },
    middleware: {
      globalMiddlewareEnabled: true,
      customLoginPage: true,
    },
  },

  runtimeConfig: {
    databaseUrl: process.env.NUXT_DATABASE_URL || '',
    externalMembersApiUrl: process.env.NUXT_EXTERNAL_MEMBERS_API_URL || '',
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

  vite: {
    optimizeDeps: {
      include: [
        '@vue/devtools-core',
        '@vue/devtools-kit',
      ]
    }
  }
})