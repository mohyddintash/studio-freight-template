<template>
    <nuxt-layout>
        <main class="error-page">
            <h1>404 Not Found</h1>
            <p>{{ error.message }}</p>
            <btn @click="handleError">Back</btn>
        </main>
    </nuxt-layout>
</template>

<script setup>
const props = defineProps({
    error: Object,
})

const handleError = () => clearError({ redirect: '/' })

console.error(props.error.message, props.error.stack)
</script>

<style lang="scss">
.error-page {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 1em;
}
</style>
