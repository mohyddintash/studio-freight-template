<template>
    <main :class="['sandbox', { ready: ready }]">
        <transition name="fade" mode="out-in">
            <div class="slider" ref="slider" :key="sliderIndex">
                <template v-for="(slide, i) in slides">
                    <component
                        v-if="sliderIndex === i"
                        :is="resolveComponent(`sandbox-entries-${slide}`)"
                        :key="i"
                    />
                </template>
            </div>
        </transition>

        <div class="slider-controls">
            <button @click="prevSlide" :disabled="sliderIndex === 0">
                <sandbox-nav-button />
            </button>

            <transition name="fade">
                <span v-if="sliderIndex > 0"
                    >{{ sliderIndex }} / {{ numSlides - 1 }}</span
                >
            </transition>

            <button
                @click="nextSlide"
                :disabled="sliderIndex === numSlides - 1"
            >
                <sandbox-nav-button />
            </button>
        </div>
    </main>
</template>

<script setup>
const { title } = defineProps({ title: String })
useHead({
    title: `${title} | Studio Freight`,
})

definePageMeta({
    layout: 'sandbox',
})

const slides = ['title', 'code-example', 'figma-example', 'content-example']

const ready = ref(false)
const sliderIndex = ref(0)
const numSlides = ref(0)

const route = useRoute()

const setNumSlides = () => {
    numSlides.value = slides.length
}
onMounted(async () => {
    setNumSlides()
    if (route.query?.slide) {
        sliderIndex.value = parseInt(route.query.slide)
    }
    await new Promise((res) => setTimeout(res, 200))
    ready.value = true
})

// Slide navigation
const prevSlide = () => {
    if (sliderIndex.value > 0) {
        sliderIndex.value = sliderIndex.value - 1
    }
}
const nextSlide = () => {
    if (sliderIndex.value + 1 < numSlides.value) {
        sliderIndex.value = sliderIndex.value + 1
    }
}

// Arrow key navigation
onKeyStroke('ArrowLeft', () => {
    prevSlide()
})
onKeyStroke('ArrowRight', () => {
    nextSlide()
})

// Slide transition
watch(sliderIndex, () => {
    navigateTo({
        query: {
            slide: sliderIndex.value,
        },
    })
})
</script>

<style lang="scss">
main.sandbox {
    position: relative;
    @include fade-on-ready;

    .slider {
        position: fixed;
        top: 0;
        left: 0;
    }

    .slider-controls {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: desktop-vw(16px) desktop-vw(20px);

        .sandbox-nav-button {
            width: desktop-vw(20px);
            height: desktop-vw(20px);
            overflow: visible;
            border: 1px solid var(--theme-bg);
            border-radius: 50%;
        }
        button:first-child {
            transform: scaleX(-1);
        }
        button {
            cursor: pointer;
            display: block;

            &:disabled {
                opacity: 0.3;
                cursor: default;
            }
        }
        span {
            font-size: desktop-vw(12px);
            -webkit-text-stroke: 0.3px var(--theme-bg);
        }
    }
}
</style>
