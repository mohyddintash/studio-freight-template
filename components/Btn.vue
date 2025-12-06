<template>
    <component
        :class="[
            `btn p-s size-${size}`,
            { secondary: secondary },
            { hover: hover },
        ]"
        :is="href ? resolveComponent('a-div') : 'button'"
        :href="href"
    >
        <span v-if="slots.default"><slot /></span>
        <span v-if="arrow" class="arrow">→</span>
        <span v-if="icon" class="inline-icon">
            <component :is="resolveComponent(`svg-button-${icon}`)" />
        </span>

        <span v-if="loading" class="loading">
            <svg-util-spinner />
        </span>
    </component>
</template>

<script setup>
const props = defineProps({
    href: String,
    secondary: {
        type: Boolean,
        default: () => false,
    },
    size: {
        type: String,
        default: () => 'sm',
    },
    arrow: {
        type: Boolean,
        default: () => false,
    },
    icon: {
        type: String,
    },
    loading: {
        type: Boolean,
        default: () => false,
    },
    hover: {
        type: Boolean,
        default: () => true,
    },
})

const slots = useSlots()
</script>

<style lang="scss">
.btn {
    --t-duration: 350ms;
    --t-ease: var(--ease-out-quad);
    display: inline-flex;
    align-items: center;
    padding: desktop-vw(6px) desktop-vw(10px);
    background: var(--theme-fg);
    color: var(--theme-bg);
    border-radius: desktop-vw(24px);
    position: relative;
    overflow: hidden;
    cursor: pointer;
    transition: color var(--t-duration) var(--t-ease),
        border-color var(--t-duration) var(--t-ease),
        opacity var(--t-duration) var(--t-ease);

    @include mobile {
        padding: mobile-vw(6px) mobile-vw(10px);
        border-radius: mobile-vw(24px);
    }

    &.size-lg {
        display: block;
        width: 100%;
        padding: desktop-vw(12px) 0;
        text-align: center;
        border-radius: desktop-vw(4px);
        @include p;

        @include mobile {
            padding: mobile-vw(12px) 0;
            border-radius: mobile-vw(4px);
        }
    }

    span {
        white-space: nowrap;
        position: relative;
        transition: color var(--t-duration) var(--t-ease);
    }
    .text {
        position: relative;
        display: block;
        overflow: hidden;
        transition: transform var(--t-duration) var(--t-ease);

        span {
            display: inline-block;
            transition: transform var(--t-duration) var(--t-ease);
        }
    }
    .arrow,
    .inline-icon {
        transition: transform var(--t-duration) var(--t-ease),
            opacity var(--t-duration) var(--t-ease);

        &:not(:only-child) {
            margin-left: 0.5em;
        }
    }
    .inline-icon,
    .loading {
        width: desktop-vw(10px);
        height: 1em;
        display: flex;
        align-items: center;

        svg {
            width: 100%;
            height: auto;
        }

        @include mobile {
            width: mobile-vw(10px);
        }
    }

    &.secondary {
        background: var(--theme-shade);
        color: var(--theme-fg);

        .text {
            span {
                color: var(--theme-fg);
            }
        }
    }

    &.hover {
        &:hover,
        &.active,
        &.router-link-active {
            color: var(--theme-fg);
            background: var(--theme-bg);
        }
    }

    &:not(.hover) {
        cursor: default;
    }

    &:disabled,
    &.disabled {
        opacity: 0.16;
        pointer-events: none;
    }
}
</style>
