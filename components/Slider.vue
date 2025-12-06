<template>
    <div class="slider">
        <div class="slider-container" ref="emblaNode">
            <div class="slides">
                <slot />
            </div>
        </div>
    </div>
</template>

<script setup>
import embla from 'embla-carousel-vue'
import ClassNames from 'embla-carousel-class-names'
import Autoplay from 'embla-carousel-autoplay'

const props = defineProps({
    emblaOptions: {
        type: Object,
        default: () => {},
    },
    autoplay: {
        type: Boolean,
        default: () => false,
    },
    autoplayOptions: {
        type: Object,
        default: () => {},
    },
})

const plugins = computed(() => {
    const base = [ClassNames()]
    if (props.autoplay) {
        base.push(Autoplay(props.autoplayOptions))
    }
    return base
})

const [emblaNode, emblaApi] = embla(props.emblaOptions, plugins.value)

defineExpose({
    api: emblaApi,
})
</script>

<style lang="scss">
.slider {
    .slider-container {
        max-width: 100vw;
        overflow: hidden;
    }
    .slides {
        display: flex;

        > * {
            flex-shrink: 0;
        }
    }
}
</style>
