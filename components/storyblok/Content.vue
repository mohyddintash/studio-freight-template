<template>
    <div class="storyblok-content" ref="container">
        <content />
    </div>
</template>

<script setup>
import { ComponentTypes, MarkTypes, LinkTypes } from '~/libs/storyblok/types'

const { field, resolvers } = defineProps({ field: Object, resolvers: Object })

const container = ref()
defineExpose({ container })

const COMPONENT_MAP = {
    link: {
        vueName: 'storyblok-link',
        attrs: {
            class: 'button',
            button: true,
        },
    },
}

// Render custom components
const mapComponents = (node) => {
    return node?.attrs?.body?.map((blok) => {
        const mapped = COMPONENT_MAP[blok.component]

        const resolved = mapped ? resolveComponent(mapped.vueName) : 'div'

        return h(
            resolved,
            {
                ...mapped.attrs,
                blok,
            },
            node.children
        )
    })
}

const { render } = useRichText({
    resolvers: {
        // [BlockTypes.PARAGRAPH]: (node) => {
        //     return h('span', { class: 'p', ...node.attrs }, node.children)
        // },
        [ComponentTypes.COMPONENT]: mapComponents,
        [MarkTypes.LINK]: ({ text, attrs }) => {
            let href = ''
            let target = '_self'

            switch (attrs?.linktype) {
                case LinkTypes.ASSET:
                case LinkTypes.URL:
                    href = attrs?.href
                    target = '_blank'
                    break
                case LinkTypes.EMAIL:
                    href = `mailto:${attrs?.href}`
                    target = '_blank'
                    break
                case LinkTypes.STORY: {
                    const RouterLink = resolveComponent('nuxt-link')
                    if (!RouterLink) {
                        return h('a', { href, target: attrs?.target }, text)
                    }

                    return h(
                        RouterLink,
                        { to: attrs?.href, target: attrs?.target },
                        { default: () => text }
                    )
                }
            }

            return h('a', { href: attrs?.href, target }, text)
        },
        ...resolvers,
    },
})

const content = () => render(field.content)
</script>

<style lang="scss">
.storyblok-content {
    img {
        max-width: 100%;
        height: auto;
    }
    p {
        min-height: 1px;
    }
    & > * {
        margin-bottom: desktop-vw(20px);
        margin-top: desktop-vw(20px);
    }
    & > *:first-child {
        margin-top: 0;
    }
    & > *:last-child {
        margin-bottom: 0;
    }

    .storyblok-link:not(.button) {
        display: inline;
        text-decoration: underline;
    }
}
</style>
