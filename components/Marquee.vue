<template>
    <div
        :class="['marquee', { reverse: reverse }]"
        @mouseenter="isHovered = true"
        @mouseleave="isHovered = false"
        ref="container"
    >
        <div
            class="inner"
            v-for="i in parseInt(repeat)"
            ref="elements"
            :key="i"
        >
            <slot />
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    repeat: {
        type: [String, Number],
        default: () => 2,
    },
    speed: {
        type: [String, Number],
        default: () => 0.07,
    },
    reverse: {
        type: Boolean,
        default: () => false,
    },
    pauseOnHover: {
        type: Boolean,
        default: () => false,
    },
})

const transform = ref(0)
const isHovered = ref(false)
const isIntersected = ref(false)
const container = ref()
const elements = ref([])

const lenis = useLenis()
useIntersectionObserver(container, ([{ isIntersecting }]) => {
    isIntersected.value = isIntersecting
})
const { isDesktop } = useBreakpoints()

useFrame((_, delta) => {
    if (!isIntersected.value) return
    if (props.pauseOnHover && isHovered.value) return

    if (isNaN(transform.value)) transform.value = 0

    const velocity = lenis.value?.velocity || 0
    let adjSpeed = parseFloat(props.speed)

    if (isDesktop.value) {
        adjSpeed *= 1 + Math.abs(velocity / 10)
    }

    let newTransform = transform.value
    if (props.reverse) {
        newTransform -= delta * adjSpeed
    } else {
        newTransform += delta * adjSpeed
    }

    const { width } = useElementSize(elements.value[0])
    transform.value = newTransform % width.value

    elements.value.forEach((el) => {
        el.style.transform = `translate3d(${-transform.value}px,0,0)`
    })
})
</script>

<style lang="scss">
.marquee {
    display: flex;
    max-width: 100vw;
    overflow-x: clip;
    will-change: transform;

    &.reverse {
        flex-direction: row-reverse;
    }

    .inner {
        display: flex;
        white-space: nowrap;

        > * {
            flex-shrink: 0;
        }
    }
}
</style>
