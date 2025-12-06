<template>
    <div class="sandbox-title">
        <h1>
            <slot name="header" />
        </h1>
        <p>
            <slot name="description" />
        </p>
    </div>
</template>

<script setup></script>

<style lang="scss">
.sandbox-title {
    p {
        max-width: desktop-vw(400px);
        font-size: desktop-vw(16px);
        margin-top: desktop-vw(16px);
    }
}
</style>
