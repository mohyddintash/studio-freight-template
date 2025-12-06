<template>
    <header class="sandbox-header">
        <nuxt-link to="/">{{ title || '' }}</nuxt-link>
        <span>Sandbox</span>
    </header>
</template>

<script setup>
const { title } = defineProps({
    title: String,
})
</script>

<style lang="scss">
.sandbox-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 5;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: desktop-vw(16px) desktop-vw(20px);

    a {
        font-size: desktop-vw(16px);
        text-transform: none;
    }
}
</style>
