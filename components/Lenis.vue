<template>
    <div v-if="!root" class="lenis" ref="wrapper">
        <div ref="content">
            <slot />
        </div>
    </div>

    <slot v-else />
</template>

<script setup>
import Lenis from 'lenis'
import Tempus from 'tempus'

const { root, instance, options } = defineProps({
    root: {
        type: Boolean,
        default: () => false,
    },
    instance: { type: String },
    options: {
        type: Object,
        default: () => {},
    },
})

const lenis = shallowRef()
const wrapper = ref()
const content = ref()
const removeRaf = ref()

// Provide instance for useLenis composable
const instanceKey = `lenis${instance ? `-${instance}` : ''}`
provide(instanceKey, lenis)

// Initialize with Tempus
const initLenis = () => {
    if (lenis.value) return

    lenis.value = new Lenis({
        ...options,
        ...(!root
            ? {
                  wrapper: wrapper.value,
                  content: content.value,
                  eventsTarget: wrapper.value,
              }
            : {}),
    })

    removeRaf.value = Tempus.add((time) => {
        lenis.value.raf(time)
    })
}

// Should we init lenis?
if (!import.meta.server && !lenis.value && root) {
    // Check mounted state
    const nuxtApp = useNuxtApp()
    const isMounted = nuxtApp?.vueApp?._container

    // Init either now or on mount
    if (isMounted) initLenis()
    else nuxtApp.hook('app:mounted', initLenis)
}

onMounted(() => {
    if (!lenis.value && !root) {
        initLenis()
    }
})
// Kill lenis before unmount
onBeforeUnmount(() => {
    lenis.value?.destroy()
    removeRaf.value?.()
})

// Reset scroll on page change
const route = useRoute()
watch(
    () => route.fullPath,
    async () => {
        const nuxtApp = useNuxtApp()
        nuxtApp.hook('page:transition:finish', () => {
            lenis.value.scrollTo(0, {
                immediate: true,
            })
        })
    }
)
</script>
