import { toSass } from '../libs/sass-utils'
import sassVars from '../libs/config'

const mobileBreakpoint = sassVars.breakpoints.mobile

export default defineNuxtConfig({
    modules: [
        '@nuxt/image',
        '@vueuse/nuxt',
        '@tresjs/nuxt',
        [
            '@storyblok/nuxt',
            {
                accessToken: process.env.STORYBLOK_KEY,
                apiOptions: {
                    region: 'us',
                },
                componentsDir: '~/components',
            },
        ],
        // 'nuxt-gtag',
    ],
    app: {
        layoutTransition: false,
        pageTransition: {
            name: 'page',
            mode: 'out-in',
        },
        head: {
            link: [{ rel: 'icon', href: '/images/favicon.png' }],
        },
    },
    components: {
        global: true,
        dirs: ['~/components'],
    },
    imports: {
        dirs: ['composables/*/index.{ts,js,mjs,mts}'],
    },
    generate: {
        fallback: true,
    },
    nitro: {
        prerender: {
            crawlLinks: true,
        },
    },
    css: ['~/assets/scss/global.scss'],
    vite: {
        css: {
            preprocessorOptions: {
                scss: {
                    api: 'modern',
                    additionalData:
                        '@use "/assets/scss/_functions.scss" as *; @use "/assets/scss/_font-style.scss" as *;',
                    functions: {
                        'get($keys)': function (keys) {
                            keys = keys
                                .toString()
                                .replace(/['"]+/g, '')
                                .split('.')

                            let result = sassVars
                            for (let i = 0; i < keys.length; i++) {
                                result = result[keys[i]]
                            }

                            return toSass(result)
                        },
                        'getColors()': function () {
                            return toSass(sassVars.colors)
                        },
                        'getThemes()': function () {
                            return toSass(sassVars.themes)
                        },
                    },
                },
            },
        },
    },
    spaLoadingTemplate: false,
    image: {
        format: ['avif', 'webp', 'png'],
        screens: {
            xs: 320,
            sm: 640,
            md: 768,
            desktop: mobileBreakpoint,
            lg: 1024,
            xl: 1280,
            xxl: 1536,
            '2xl': 1536,
        },
        storyblok: {
            baseURL: 'https://a-us.storyblok.com',
        },
    },
    // ignore: [
    //     'layouts/sandbox.vue',
    //     'pages/sandbox.vue',
    //     'components/sandbox/*',
    // ],
    // gtag: {
    //     id: 'G-',
    // },
    tres: {
        glsl: true,
    },
    compatibilityDate: '2024-07-15',
})
