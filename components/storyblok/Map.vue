<template>
    <component
        v-for="blok in bloks"
        v-bind="childProps"
        :blok="blok"
        :is="resolveComponent(blok.component)"
        :key="blok._uid"
    />
</template>

<script setup>
const props = useAttrs()

const bloks = computed(() => props.bloks || [])
const childProps = computed(() => {
    const { bloks, ...other } = props
    return other
})
</script>
