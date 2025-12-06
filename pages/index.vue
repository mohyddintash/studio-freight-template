<template>
    <main class="front-page">
        <torus-mouse />

        <storyblok-media :blok="media" />
        <storyblok-content :field="content" />
    </main>
</template>

<script setup>
import { useAsyncStory    } from '~/composables/storyblok/stories.js'

const { story, refreshKey } = await useAsyncStory('landing')
useStoryblokHead(story)

const media = computed(() => story.value?.content?.media || [])
const content = computed(() => story.value?.content?.content)
</script>

<style lang="scss">
main.front-page {
    padding: 10vh 25vw;

    .storyblok-media {
        margin-bottom: 5vh;
    }
}
</style>
