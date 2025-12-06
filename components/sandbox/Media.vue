<template>
    <div class="sandbox-media">
        <img v-if="src" :src="src" />

        <video v-if="video" :src="video" loop muted autoplay playsinline />
    </div>
</template>

<script setup>
const { src, video } = defineProps({ src: String, video: String })
</script>

<style lang="scss">
.sandbox-media {
    position: relative;

    img,
    video {
        width: 100%;
        height: auto;
        border-radius: 5px;
        display: block;
    }
    video:not(:first-child) {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
}
</style>
