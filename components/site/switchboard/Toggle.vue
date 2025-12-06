<template>
    <button :class="['toggle-switch', { on: model }]" @click="onToggle">
        <div class="handle" />
    </button>
</template>

<script setup>
const model = defineModel()

const onToggle = () => {
    model.value = !model.value
}
</script>

<style lang="scss">
.toggle-switch {
    --width: #{desktop-vw(30px)};
    display: block;
    position: relative;
    width: var(--width);
    height: calc(var(--width) / 2);
    border: 1px solid var(--theme-fg);
    border-radius: 50px;
    box-sizing: content-box;
    background: var(--theme-bg);
    transition: background 400ms var(--ease-out-expo);
    cursor: pointer;

    .handle {
        width: 50%;
        height: 100%;
        border-radius: 50%;
        background: var(--theme-fg);
        position: absolute;
        top: 0;
        left: 0;
        transform: none;
        transition: transform 400ms var(--ease-out-expo);
    }
    &.on {
        background: var(--theme-contrast);

        .handle {
            transform: translateX(100%);
        }
    }
}
</style>
