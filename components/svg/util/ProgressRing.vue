<template>
    <svg
        ref="container"
        class="svg-progress-ring"
        width="30"
        height="30"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        :style="styles"
    >
        <circle id="bg" cx="50" cy="50" r="40" stroke-width="4" />
        <circle
            id="circle"
            ref="circle"
            cx="50"
            cy="50"
            r="40"
            stroke="currentColor"
            stroke-width="4"
        />
    </svg>
</template>

<script setup>
const props = defineProps({
    progress: Number,
})

const container = ref()
const circle = ref()
const circleLength = ref()

const { width: winWidth, height: winHeight } = useWindowSize()
const { width: clientWidth, height: clientHeight } =
    useElementBounding(container)

const viewBoxScale = computed(() => {
    return winWidth.value > winHeight.value
        ? clientWidth.value / 30
        : clientHeight.value / 30
})
const circleProgress = computed(() => {
    return circleLength.value - circleLength.value * props.progress
})
const calculateCircleLength = () => {
    circleLength.value = circle.value.getTotalLength()
}
const styles = computed(() => {
    return {
        '--circle-length': circleLength.value,
        '--circle-progress': circleProgress.value,
    }
})

onMounted(calculateCircleLength)
watch(winWidth, calculateCircleLength)
</script>

<style lang="scss">
.svg-progress-ring {
    pointer-events: none;
    transform: rotate(90deg);

    #bg {
        stroke: rgba(#fff, 0.3);
    }
    #circle {
        stroke-dasharray: var(--circle-length);
        stroke-dashoffset: var(--circle-progress);
    }
}
</style>
