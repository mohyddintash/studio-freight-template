<template>
    <template v-if="blok">
        <btn
            v-if="button"
            class="storyblok-link"
            v-editable="blok"
            v-bind="childProps"
            :href="resolveLink(blok.url)"
        >
            {{ blok.text }}
        </btn>
        <a-div
            v-else
            class="storyblok-link"
            v-editable="blok"
            :href="resolveLink(blok.url)"
        >
            {{ blok.text }}
        </a-div>
    </template>
</template>

<script setup>
import { resolveLink } from '~/libs/storyblok/resolveLink'

const props = useAttrs()

const blok = useUnwrapBlok(props.blok)
const button = computed(() => (props.button !== undefined ? true : false))
const childProps = computed(() => {
    const { blok, button, ...other } = props
    return other
})
</script>
