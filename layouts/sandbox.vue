<template>
    <studio>
        <div :class="classes" :style="styles">
            <sandbox-header v-bind="CONFIG" ref="header" />

            <nuxt-page v-bind="CONFIG" />

            <client-only>
                <site-switchboard />
                <stats />
                <grid-debug />
            </client-only>
        </div>
    </studio>
</template>

<script setup>
import _kebabCase from 'lodash/kebabCase'

// composables
const { height } = useWindowSize()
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
        'sandbox',
        `theme-${theme}`,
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

const CONFIG = {
    title: 'Starter Kit',
}
</script>

<style lang="scss">
.container.sandbox {
    transition: min-height 150ms linear, opacity 600ms;
    --win-height: 100vh;
    min-height: var(--win-height);
    grid-template-rows: 1fr auto;
    display: grid;
    position: relative;
    background: var(--theme-bg);
    color: var(--theme-fg);

    .sandbox-header,
    main.sandbox {
        --font-sans: sans-serif;
        --font-serif: serif;
        --font-mono: monospace;

        font-family: var(--font-sans);
        font-size: desktop-vw(16px);
        text-transform: none;

        h1,
        h2,
        h3,
        h4,
        h5,
        h6,
        p {
            font-family: var(--font-sans);
            font-style: normal;
            text-transform: none;
        }

        h1 {
            font-size: desktop-vw(92px);
            font-weight: bold;
        }
        h2 {
            font-size: desktop-vw(72px);
            font-weight: bold;
        }
        h3 {
            font-size: desktop-vw(48px);
            font-weight: bold;
        }
        h4 {
            font-size: desktop-vw(32px);
            font-weight: bold;
        }
        h5 {
            font-size: desktop-vw(24px);
            font-weight: bold;
        }
        h6 {
            font-size: desktop-vw(18px);
            font-weight: bold;
        }

        button,
        input,
        a {
            font-family: var(--font-sans);
            cursor: pointer;
        }
        ul {
            list-style: unset;
            padding-left: 0.75em;
        }
        ol {
            list-style-type: decimal-leading-zero;
            padding-left: 1.5em;
        }
    }
}
</style>
