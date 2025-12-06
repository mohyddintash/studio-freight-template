import { useLoadLocalJson } from './utils'

// ---- GET ONE STORY FROM JSON ----
export const useJsonStory = async (url) => {
    const story = ref()

    const localJsonPath = `data/${url}.json`

    const fetchStory = async () => {
        console.log('Loading story from local JSON:', localJsonPath)

        const local = await useLoadLocalJson(localJsonPath)

        if (local) {
            console.log('Successfully loaded story from local JSON')
            return local
        }

        console.error('Failed to load story from local JSON:', localJsonPath)
        throw new Error(`Story not found in local JSON: ${url}`)
    }

    const { data, error } = await useAsyncData(`json-${url}`, fetchStory)

    watchEffect(() => {
        if (data.value?.content) {
            story.value = data.value
        }
    })

    if (error.value) {
        throw createError({
            statusCode: 404,
            statusMessage: `Story not found in vault: ${url}`,
            fatal: true,
        })
    }

    return { story }
}

// ---- QUERY MULTIPLE STORIES FROM JSON ----
export const useJsonStoryQuery = async (key, options = {}) => {
    const { startsWith, filterBy } = options

    const fetchStories = async () => {
        console.log('Loading stories from local JSON with key:', key)

        // Try to load a stories index file first
        const indexPath = `data/stories-index.json`
        const index = await useLoadLocalJson(indexPath)

        if (index?.stories) {
            console.log('Loaded stories from index file')
            let stories = index.stories

            // Filter by startsWith if provided
            if (startsWith) {
                stories = stories.filter((story) =>
                    story.full_slug?.startsWith(startsWith)
                )
            }

            // Apply custom filter if provided
            if (filterBy) {
                stories = stories.filter(filterBy)
            }

            return stories
        }

        console.error('Failed to load stories index from local JSON')
        throw new Error('Stories index not found in vault')
    }

    const data = await useAsyncData(`json-query-${key}`, fetchStories)
    return data
}

// ---- GET ALL STORIES FROM JSON ----
export const useJsonGetAllStories = async (key, options = {}) => {
    const { content_type, filterBy } = options

    const fetchAllStories = async () => {
        console.log('Loading all stories from local JSON with key:', key)

        const indexPath = `data/stories-index.json`
        const index = await useLoadLocalJson(indexPath)

        if (index?.stories) {
            console.log('Loaded all stories from index file')
            let stories = index.stories

            // Filter by content type if provided
            if (content_type) {
                stories = stories.filter(
                    (story) => story.content?.component === content_type
                )
            }

            // Apply custom filter if provided
            if (filterBy) {
                stories = stories.filter(filterBy)
            }

            return stories
        }

        console.error('Failed to load stories index from local JSON')
        throw new Error('Stories index not found in vault')
    }

    const data = await useAsyncData(`json-all-${key}`, fetchAllStories)
    return data
}

// ---- SEARCH STORIES IN JSON ----
export const useJsonStorySearch = (options = {}) => {
    const { content_type } = options
    const stories = ref()
    const error = ref()

    const search = async (input) => {
        try {
            console.log('Searching stories in local JSON for:', input)

            const indexPath = `data/stories-index.json`
            const index = await useLoadLocalJson(indexPath)

            if (index?.stories) {
                let allStories = index.stories

                // Filter by content type if provided
                if (content_type) {
                    allStories = allStories.filter(
                        (story) => story.content?.component === content_type
                    )
                }

                // Simple search implementation - you might want to enhance this
                const searchTerm = input.toLowerCase()
                const filtered = allStories.filter(
                    (story) =>
                        story.name?.toLowerCase().includes(searchTerm) ||
                        story.full_slug?.toLowerCase().includes(searchTerm) ||
                        story.content?.title?.toLowerCase().includes(searchTerm)
                )

                console.log(
                    `Found ${filtered.length} stories matching search term`
                )
                stories.value = filtered
            } else {
                throw new Error('Stories index not found in vault')
            }
        } catch (err) {
            console.error('Search failed:', err)
            error.value = err
        }
    }

    return { stories, search, error }
}

// ---- GET ALL TAGS FROM JSON ----
export const useJsonStoryblokTags = async (key) => {
    const fetchTags = async () => {
        console.log('Loading tags from local JSON with key:', key)

        const tagsPath = `data/tags.json`
        const tagsData = await useLoadLocalJson(tagsPath)

        if (tagsData?.tags) {
            console.log('Loaded tags from local JSON')
            // Filter tags that have taggings (similar to original logic)
            return tagsData.tags.filter((tag) => tag.taggings_count > 0)
        }

        console.error('Failed to load tags from local JSON')
        throw new Error('Tags not found in vault')
    }

    const data = await useAsyncData(`json-tags-${key}`, fetchTags)
    return data
}
