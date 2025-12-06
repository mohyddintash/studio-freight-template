<template>
    <div class="slide">
        <slot />

        <div
            v-show="hasContext"
            :class="['context theme-dark', { open: contextOpen }]"
            ref="contextEl"
        >
            <button class="context-handle" @click="contextOpen = !contextOpen">
                Context
            </button>

            <div class="content entry" data-lenis-prevent>
                <slot name="context" />
            </div>
        </div>
    </div>
</template>

<script setup>
const contextEl = ref()
const contextOpen = ref(false)

onClickOutside(contextEl, () => (contextOpen.value = false))

const slots = useSlots()
const hasContext = computed(() => {
    return !!slots['context']
})
</script>

<style lang="scss">
.slide {
    width: 100vw;
    height: 100vh;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    position: relative;
    overflow: hidden;

    .context {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: desktop-vw(480px);
        transition: transform 500ms var(--ease-out-expo);
        color: var(--theme-fg);
        z-index: 100;

        &:not(.open) {
            transform: translateX(100%);
        }

        .context-handle {
            position: absolute;
            left: 0;
            top: 25vh;
            transform: translateX(-100%);
            writing-mode: vertical-lr;
            text-orientation: upright;
            padding: 1em 0.4em 1em 0.5em;
            font-family: var(--font-sans);
            font-size: desktop-vw(10px);
            background: var(--theme-bg);
            border: solid white;
            border-width: 1px 0 1px 1px;
            border-radius: 5px 0 0 5px;
            text-transform: uppercase;
            cursor: pointer;
        }
        .content {
            padding: desktop-vw(50px) desktop-vw(30px);
            height: 100vh;
            overflow-y: auto;
            background: var(--theme-bg);

            p {
                font-size: desktop-vw(16px);
            }
            .sandbox-media {
                width: desktop-vw(350px);
                margin: desktop-vw(30px) auto;
            }
            em {
                font-style: italic;
            }
            strong {
                font-style: bold;
            }
        }
    }
}
</style>
