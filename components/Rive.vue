<template>
    <div class="rive">
        <canvas ref="canvas" />
    </div>
</template>

<script setup>
import { Rive } from '@rive-app/canvas'

const props = defineProps({
    src: String,
    autoplay: {
        type: Boolean,
        default: true,
    },
    threshold: {
        type: Number,
        default: () => 0,
    },
    intersect: {
        type: Boolean,
        default: () => true,
    },
})

const canvas = ref()
const instance = ref()
const intersecting = ref(false)

const { width, height } = useElementSize(canvas)

onMounted(() => {
    canvas.value.width = width.value
    canvas.value.height = height.value

    if (!props.src) return

    instance.value = new Rive({
        canvas: canvas.value,
        src: props.src,
        autoplay: props.autoplay,
    })
})

useIntersectionObserver(
    canvas,
    ([{ isIntersecting }]) => {
        intersecting.value = isIntersecting
    },
    {
        threshold: props.threshold,
    }
)
watch(intersecting, () => {
    if (!props.intersect || !props.autoplay) return

    if (intersecting.value) {
        instance.value?.play()
    } else {
        instance.value?.pause()
    }
})

defineExpose({
    play: () => instance.value?.play(),
    pause: () => instance.value?.pause(),
})
</script>

<style lang="scss">
.rive {
    position: relative;

    canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
    }
}
</style>
