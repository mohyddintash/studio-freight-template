// ---- GET ONE STORY ----
export const useAsyncStory = async (
    url,
    apiOptions = {},
    bridgeOptions = {}
) => {
    const { $preview, hook } = useNuxtApp()
    const version = $preview ? 'draft' : 'published'
    const refreshKey = ref(url)
    const story = ref()

    hook('page:finish', async () => {
        if ($preview && !import.meta.dev) {
            const { data } = await useStoryblokApi().get(`cdn/stories/${url}`, {
                version: 'draft',
                resolve_links: 'url',
                resolve_links_level: 2,
                ...apiOptions,
            })

            story.value = data.story

            refreshKey.value = Math.random() + (1).toString(36).substring(7)
        }
    })

    onMounted(async () => {
        if (story.value && story.value.id) {
            useStoryblokBridge(
                story.value.id,
                (evStory) => {
                    story.value = evStory
                    refreshKey.value =
                        Math.random() + (1).toString(36).substring(7)
                },
                { preventClicks: true, resolveLinks: 'url', ...bridgeOptions }
            )
        }
    })

    const { data } = await useAsyncData(url, async () => {
        const { data } = await useStoryblokApi().get(`cdn/stories/${url}`, {
            version,
            resolve_links: 'url',
            resolve_links_level: 2,
            ...apiOptions,
        })

        return data?.story
    })

    // Assign or throw
    if (data.value?.content) {
        story.value = data.value
    } else {
        throw createError({
            statusCode: 404,
            statusMessage: 'Not Found',
            fatal: true,
        })
    }

    return { story, refreshKey }
}

// ---- QUERY MULTIPLE STORIES ----
export const useJsonStoryQuery = async (key, apiOptions) => {
    usePreview()
    const storyblokApi = useStoryblokApi()
    const { $preview } = useNuxtApp()
    const version = $preview ? 'draft' : 'published'

    const data = await useAsyncData(key, async () => {
        const { data: sbData } = await storyblokApi.get('cdn/stories/', {
            version,
            ...apiOptions,
        })

        return sbData.stories
    })

    return data
}

// ---- GET ALL STORIES OF TYPE WITH PAGINATION ----
export const useJsonGetAllStories = async (key, apiOptions) => {
    usePreview()
    const storyblokApi = useStoryblokApi()
    const { $preview } = useNuxtApp()
    const version = $preview ? 'draft' : 'published'

    const PAGE_SIZE = 100

    const data = await useAsyncData(key, async () => {
        let allStories = []
        let page = 1

        const fetchPage = async () => {
            const { data } = await storyblokApi.get('cdn/stories/', {
                version,
                per_page: PAGE_SIZE,
                page,
                ...apiOptions,
            })

            allStories.push(...data.stories)

            if (data.stories.length === PAGE_SIZE) {
                page++
                await fetchPage()
            }
        }

        await fetchPage()

        return allStories
    })

    return data
}

// ---- SEARCH STORIES ----
export const useJsonStorySearch = (apiOptions) => {
    const storyblokApi = useStoryblokApi()
    const { $preview } = useNuxtApp()
    const version = $preview ? 'draft' : 'published'

    const stories = ref()
    const error = ref()

    const search = async (input) => {
        try {
            const { data } = await storyblokApi.get(`cdn/stories/`, {
                version,
                search_term: input,
                ...apiOptions,
            })

            stories.value = data.stories || []
        } catch (err) {
            error.value = err
        }
    }

    return { stories, search, error }
}

// ---- GET ALL TAGS ----
export const useJsonStoryblokTags = async (key, apiOptions) => {
    usePreview()
    const storyblokApi = useStoryblokApi()
    const { $preview } = useNuxtApp()
    const version = $preview ? 'draft' : 'published'

    const { data } = await useAsyncData(key, async () => {
        const { data: sbData } = await storyblokApi.get('cdn/tags/', {
            version,
            ...apiOptions,
        })

        const allTags = sbData.tags

        return allTags.filter((tag) => tag.taggings_count > 0)
    })

    return data
}
