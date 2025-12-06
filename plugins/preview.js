export default defineNuxtPlugin(() => {
    const dev = import.meta.dev
    const route = useRoute()

    const preview = dev ? true : route.query?._storyblok || false

    return { provide: { preview } }
})
