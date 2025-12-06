<template>
    <header class="site-header">
        <svg-logo />

        <nav>
            <storyblok-link v-for="menuItem in menu" :blok="menuItem" />
            <site-switchboard-toggle v-model="themeToggle" />
        </nav>
    </header>
</template>

<script setup>
import { useSettings    } from '~/composables/storyblok/settings.js'

const { settings, refreshKey } = useSettings()

const menu = computed(() => settings.value?.header_menu || [])

const theme = useTheme()
const themeToggle = ref(false)
watch(themeToggle, (darkMode) => {
    if (darkMode) {
        theme.value = 'dark'
    } else {
        theme.value = 'light'
    }
})
</script>
x

<style lang="scss">
.site-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    padding: var(--layout-margin);
    display: flex;
    justify-content: space-between;

    svg {
        height: desktop-vw(22px);
        width: auto;
    }
    nav {
        display: flex;
        gap: desktop-vw(20px);
    }
}
</style>
