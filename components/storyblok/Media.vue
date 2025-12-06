<template>
    <div
        v-if="blok"
        :class="[
            'storyblok-media',
            { 'fill-space': fillSpace },
            `fit-${fit}`,
            { 'video-loaded': videoSrc && videoLoaded },
            { parallax: parallax },
        ]"
        :style="styles"
        v-editable="blok"
        ref="container"
    >
        <div class="image-sizer">
            <template v-if="imgSrc">
                <div
                    v-if="isSvg"
                    class="svg"
                    :style="{ backgroundImage: `url(${imgSrc})` }"
                />

                <nuxt-img
                    v-else
                    provider="storyblok"
                    ref="image"
                    quality="90"
                    :src="imgSrc"
                    :alt="imgAlt"
                    :sizes="sizes"
                    :width="width"
                    :height="height"
                    fit="in"
                    @load="imageLoaded = true"
                />
            </template>

            <transition v-if="videoSrc" v-show="videoLoaded" :name="transition">
                <video
                    ref="video"
                    :src="videoSrc"
                    :width="width"
                    :height="height"
                    :muted="muted"
                    :autoplay="autoplay"
                    :loop="loop"
                    preload="auto"
                    playsinline
                    @canplaythrough="videoLoaded = true"
                />
            </transition>

            <lottie
                v-if="lottieSrc"
                class="lottie"
                :src="lottieSrc"
                :loop="loop"
                :autoplay="autoplay"
                :intersect="intersect"
                :playOnHover="lottiePlayOnHover"
                ref="animation"
            />
        </div>
    </div>
</template>

<script setup>
import gsap from 'gsap'

const props = defineProps({
    blok: Object,
    mobileSize: {
        type: String,
        default: () => '100vw',
    },
    desktopSize: {
        type: String,
        default: () => '100vw',
    },
    aspect: {
        type: [String, Number],
        default: () => -1,
    },
    transition: {
        type: String,
        default: () => 'fade',
    },
    hidePreview: {
        type: Boolean,
        default: () => false,
    },
    fillSpace: {
        type: Boolean,
        default: () => false,
    },
    fit: {
        type: String,
        default: () => 'cover',
    },
    transparent: {
        type: Boolean,
        default: () => false,
    },
    muted: {
        type: Boolean,
        default: () => true,
    },
    autoplay: {
        type: Boolean,
        default: () => true,
    },
    lottiePlayOnHover: {
        type: Boolean,
        default: () => true,
    },
    intersect: {
        type: Boolean,
        default: () => true,
    },
    loop: {
        type: Boolean,
        default: () => true,
    },
    parallax: {
        type: Boolean,
        default: () => false,
    },
})

// From blok
const blok = useUnwrapBlok(props.blok)

const imgSrc = computed(() => blok?.image?.filename)
const imgAlt = computed(() => blok?.image?.alt)
const videoSrc = computed(() => blok?.video?.filename)
const lottieSrc = computed(() => blok?.lottie?.filename)
const isSvg = computed(
    () => imgSrc.value?.substring(imgSrc.value.length - 4) === '.svg'
)

// Sizing
const sizes = computed(() => {
    return `${props.mobileSize} desktop:${props.desktopSize} lg:${props.desktopSize} xl:${props.desktopSize} xxl:${props.desktopSize}`
})

// Loading
const container = ref()
const image = ref()
const imageLoaded = ref(false)
const video = ref()
const videoLoaded = ref(false)
const animation = ref()
onMounted(() => {
    if (video.value?.readyState >= 3) videoLoaded.value = true
})

// Aspect, srcset
const { width, height, ratio } = useImageAspect(imgSrc.value)
const aspect = computed(() => {
    // calculate if no aspect provided
    if (props.aspect === -1) {
        return ratio.value * 100
    }

    // otherwise, parse provided aspect, handling both 56.25 and 0.5625 style
    const toParse = parseFloat(props.aspect)
    return toParse <= 1 ? toParse * 100 : toParse
})
const styles = computed(() => ({ '--aspect': aspect.value + '%' }))

const play = () => {
    video.value?.play()
    animation.value?.play()
}
const pause = () => {
    video.value?.pause()
    animation.value?.pause()
}
defineExpose({
    container,
    play,
    pause,
    goToAndPlay: (value) => animation.value?.goToAndPlay(value),
    goToAndStop: (value) => animation.value?.goToAndStop(value),
})

// Parallax
const parallaxProgress = ref(0)
if (props.parallax && !videoSrc.value) {
    useScrollProgress(
        container,
        (p) => {
            gsap.set(container.value, { '--parallax': p })
        },
        0.5,
        0
    )
}
</script>

<style lang="scss">
.storyblok-media {
    position: relative;
    width: 100%;
    overflow: hidden;

    .image-sizer {
        overflow: hidden;
        padding-bottom: var(--aspect);

        & > * {
            display: block;
            position: absolute;
            height: 100%;
            width: 100%;
            left: 0;
            top: 0;
        }
        .svg {
            background-size: cover;
            background-repeat: no-repeat;
        }
    }

    // fill space
    &.fill-space {
        position: absolute;
        bottom: 0;
        right: 0;
        left: 0;
        top: 0;

        .image-sizer {
            padding-bottom: 0;
            position: absolute;
            top: 0;
            right: 0;
            bottom: 0;
            left: 0;
        }
    }

    // fits
    &.fit-cover .image-sizer > * {
        object-fit: cover;
    }
    &.fit-contain .image-sizer > * {
        object-fit: contain;
    }

    /* Hide background image on video load */
    &.video-loaded img {
        opacity: 0;
    }

    &.parallax {
        --parallax: 0;

        @include desktop {
            img,
            video {
                transform-origin: top;
                transform: scale(1.1)
                    translate3d(0, calc(10% * var(--parallax) * -1), 0);
            }
        }
    }
}
</style>
