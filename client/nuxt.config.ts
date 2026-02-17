// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-02-16',
  future: {
    compatibilityVersion: 4,
  },
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  modules: [
    '@nuxt/ui',
    'nuxt-graphql-client',
    '@vueuse/nuxt',
    '@nuxtjs/i18n',
    '@nuxt/eslint'
  ],

  runtimeConfig: {
    public: {
      gqlHost: process.env.NUXT_PUBLIC_GQL_HOST
    }
  },

  'graphql-client': {
    codegen: true,
    clients: {
      default: {
        host: process.env.NUXT_PUBLIC_GQL_HOST || 'http://localhost:3001/graphql',
        token: {
          type: 'Bearer',
          name: 'Authorization',
        },
        tokenStorage: {
          mode: 'localStorage',
          name: 'authToken',
        },
      },
    },
  },

  i18n: {
    locales: [
      { code: 'en', name: 'English', file: 'en.json' },
      { code: 'fr', name: 'Français', file: 'fr.json' },
    ],
    langDir: 'locales',
    defaultLocale: 'en',
    strategy: 'no_prefix',
    vueI18n: './i18n.config.ts'
  },
  devServer: {
    port: 3000,
  },
})
