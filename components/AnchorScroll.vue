<template></template>

<script setup>
const lenis = useLenis()
const route = useRoute()
const nuxtApp = useNuxtApp()

const scroll = (hash, duration = 2) => {
    if (!hash.length) return
    lenis.value.scrollTo(hash, { duration })
}

onMounted(() => {
    if (route.hash) {
        scroll(route.hash, 0)
    }
})

watch(
    () => route.fullPath,
    (newRoute, oldRoute) => {
        if (!route.hash.length) return
        if (newRoute !== oldRoute) {
            nuxtApp.hook('page:transition:finish', async () => {
                await new Promise((res) => setTimeout(res, 100))
                scroll(route.hash)
            })
        } else {
            scroll(route.hash)
        }
    }
)
</script>
