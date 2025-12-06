<template>
    <div
        v-if="blok && source"
        class="vector-graphic"
        v-editable="blok"
        :style="style"
    />
</template>

<script setup>
const props = defineProps({ blok: Object })
const blok = useUnwrapBlok(props.blok)

const source = computed(() => {
    const filename = blok?.svg?.filename
    return filename?.replace('https://a', 'https://a2')
})

const style = computed(() => ({
    maskImage: `url(${source.value})`,
}))
</script>

<style lang="scss">
.vector-graphic {
    mask-size: contain;
    mask-repeat: no-repeat;
    mask-position: center;
}
</style>
