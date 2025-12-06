<template>
    <div class="stats" ref="el"></div>
</template>

<script setup>
import Stats from 'stats.js'

const state = useStatsOn()

const el = ref()
const stats = ref()
const raf = ref()

const animate = () => {
    stats.value.begin()
    stats.value.end()

    raf.value = requestAnimationFrame(animate)
}

watch(
    state,
    () => {
        if (!el.value) return
        if (state.value) {
            stats.value = new Stats()
            stats.value.showPanel(0)
            el.value.appendChild(stats.value.dom)
            animate()
        } else {
            el.value.removeChild(el.value.firstChild)
            cancelAnimationFrame(raf.value)
        }
    },
    { immediate: true }
)

onBeforeUnmount(() => stats.value?.remove?.())
</script>

<style lang="scss">
.stats {
    position: fixed;
    bottom: 0;
    left: 0;

    > div {
        position: relative !important;
    }
}
</style>
