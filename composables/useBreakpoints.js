import { tryOnMounted } from '@vueuse/core'

const { width } = useWindowSize()

export default () => {
    const mounted = ref(false)

    tryOnMounted(() => {
        if (!process.server) mounted.value = true
    })

    const s = computed(() => mounted.value && width.value < 700)
    const m = computed(() => mounted.value && width.value < 960)
    const l = computed(() => mounted.value && width.value < 1100)
    const xl = computed(() => mounted.value && width.value > 2000)

    const isDesktop = computed(() => mounted.value && width.value > 800)

    return {
        isDesktop,
        s,
        m,
        l,
        xl,
    }
}
