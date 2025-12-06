<template>
    <div class="sandbox-figma">
        <iframe
            v-if="url && width < Infinity && height < Infinity"
            :width="width"
            :height="height"
            :src="embedURL"
            allowfullscreen
        />
    </div>
</template>

<script setup>
const { url } = defineProps({
    url: String,
})

const { width: winWidth, height: winHeight } = useWindowSize()

const embedURL = computed(() => {
    return `https://www.figma.com/embed?embed_host=StudioFreightSandbox
    &url=${url}`
})
const width = computed(() => winWidth.value * 0.8)
const height = computed(() => winHeight.value * 0.8)
</script>
