<template>
    <lenis root :options="{ duration: 2 }">
        <div :class="classes" :style="styles">
            <!-- WebGL -->
            <webgl-canvas />

            <site-header ref="header" />

            <slot />

            <client-only>
                <site-switchboard />
                <stats />
                <grid-debug />
                <anchor-scroll />
            </client-only>
        </div>
    </lenis>
</template>

<script setup>
import { tunnel } from '~/libs/tunnel.ts'
import _kebabCase from 'lodash/kebabCase'

// Webgl tunnel
const WebglTunnel = tunnel()
provide('webgl-tunnel', WebglTunnel)

// composables
const fontsLoading = useFontsLoading()
const fontsLoaded = useFontsLoaded()
const { height } = useWindowSize()
const route = useRoute()
const theme = useTheme()

// Header height
const header = ref(null)
const { height: headerHeight } = useElementBounding(header)

// Force update on mounted
const mounted = ref(false)
onMounted(async () => {
    mounted.value = true
})

const classes = computed(() => {
    return [
        'container',
        'default',
        _kebabCase(route.name),
        { 'fonts-loading': fontsLoading.value },
        { 'fonts-loaded': fontsLoaded.value },
        `theme-${theme.value}`,
        { mounted: mounted.value },
    ]
})

const styles = computed(() => {
    const out = {}

    const winHeight = height.value == Infinity ? '100vh' : height.value + 'px'
    if (winHeight) out['--win-height'] = winHeight
    if (headerHeight.value) out['--header-height'] = headerHeight.value + 'px'

    return out
})
</script>

<style lang="scss">
.container.default {
    transition: min-height 150ms linear, opacity 600ms;
    --win-height: 100vh;
    min-height: var(--win-height);
    grid-template-rows: 1fr auto;
    display: grid;
    position: relative;
    background: var(--theme-bg);
    color: var(--theme-fg);

    &:not(.fonts-loaded) {
        opacity: 0;
    }

    // Text selection
    ::selection {
        color: var(--theme-bg);
        background: var(--theme-fg);
    }
    ::-moz-selection {
        color: var(--theme-bg);
        background: var(--theme-fg);
    }
}
</style>
