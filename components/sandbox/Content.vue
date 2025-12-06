<template>
    <div class="sandbox-content layout-grid">
        <div class="left entry">
            <slot name="left" />
        </div>

        <div class="right entry">
            <slot name="right" />
        </div>
    </div>
</template>

<script setup></script>

<style lang="scss">
.sandbox-content {
    margin-top: desktop-vw(16px);
    margin-bottom: desktop-vw(16px);

    &:first-child {
        margin-top: 0;
    }
    &:last-child {
        margin-top: 0;
    }

    .left {
        grid-column: 2 / span 5;
    }
    .right {
        grid-column: 8 / span 3;
    }
    p {
        font-size: desktop-vw(16px);
    }
    a {
        text-transform: none;
        font-size: desktop-vw(16px);
    }
}
</style>
