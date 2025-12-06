import { tryOnMounted } from '@vueuse/core'

const mounted = ref(false)

// Check mounted state
// const nuxtApp = useNuxtApp()
// const isMounted = nuxtApp?.vueApp?._container

// if (isMounted) mounted.value = true
// else if (nuxtApp) nuxtApp.hook('app:mounted', () => mounted.value = true)

const mountedExport = Object.defineProperties(mounted, {
    mounted: { get: () => mounted },
})

const update = () => {
    if (!process.server) mounted.value = true
}
export default () => {
    tryOnMounted(update)
    update()

    return mountedExport
}
