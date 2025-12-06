import type { RouterConfig } from 'nuxt/schema'

export default <RouterConfig>{
    scrollBehavior: async () => {
        const nuxtApp = useNuxtApp()
        nuxtApp.hook('page:transition:finish', () => {
            window.scrollTo(0, 0)
        })
    },
}
