<template>
    <div
        class="lottie"
        ref="container"
        @mouseenter="hovered = true"
        @mouseleave="hovered = false"
    />
</template>

<script setup>
import lottie from 'lottie-web'

const props = defineProps({
    src: String,
    autoplay: {
        type: Boolean,
        default: true,
    },
    loop: {
        type: Boolean,
        default: () => true,
    },
    threshold: {
        type: Number,
        default: () => 0,
    },
    intersect: {
        type: Boolean,
        default: () => true,
    },
    playOnHover: {
        type: Boolean,
        default: () => true,
    },
})

const container = ref()
const animator = ref()
const intersecting = ref(false)
const hovered = ref(false)

onMounted(async () => {
    if (!props.src) return
    const animation = await $fetch(props.src)

    animator.value = lottie.loadAnimation({
        container: container.value,
        animationData: animation,
        renderer: 'svg',
        autoplay: props.autoplay && !props.playOnHover,
        loop: props.loop && !props.playOnHover,
    })

    if (!isDesktop.value && animator.value) {
        animator.value.loop = true
    }
})

const { isDesktop } = useBreakpoints()
useIntersectionObserver(
    container,
    ([{ isIntersecting }]) => {
        intersecting.value = isIntersecting
    },
    {
        threshold: props.threshold,
    }
)
watch(intersecting, () => {
    if ((!props.intersect || props.playOnHover) && isDesktop.value) return

    if (intersecting.value) {
        animator.value?.play()
    } else {
        animator.value?.pause()
    }
})
watch(hovered, () => {
    if (!props.playOnHover) return

    if (hovered.value) {
        animator.value?.goToAndPlay(0)
    } else {
        animator.value?.goToAndStop(0)
    }
})
watch(isDesktop, () => {
    if (!isDesktop.value) {
        if (animator.value) animator.value.loop = true
    } else {
        if (animator.value) animator.value.loop = false
    }
})

defineExpose({
    play: () => animator.value?.play(),
    pause: () => animator.value?.pause(),
    goToAndPlay: (value) => animator.value?.goToAndPlay(value),
    goToAndStop: (value) => animator.value?.goToAndStop(value),
})
</script>
