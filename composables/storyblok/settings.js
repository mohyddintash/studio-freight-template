// ---- GLOBAL SETTINGS ----
const refreshKey = ref()
const settingsData = ref({})
const settingsError = ref(null)
let settingsPromise
let get

const settings = Object.defineProperties(settingsData, {
    error: { get: () => settingsError.value },
    data: { get: () => settingsData.value },
    promise: { get: () => settingsPromise },
})

export const useJsonSettings = (bridge = true) => {
    const { $preview } = useNuxtApp()
    const version = $preview ? 'draft' : 'published'
    const storyblokApi = useStoryblokApi()

    // Fetch settings if it isn't already there
    if (!settingsData.value?._uid && !settingsPromise) {
        get = storyblokApi.get(`cdn/stories/global`, {
            version,
            resolve_links: 'url',
        })

        settingsPromise = get
            .then(({ data }) => {
                settingsData.value = data.story?.content || {}
                refreshKey.value = 'settings'
            })
            .catch((err) => {
                console.log('Error getting Storyblok settings: ', err)
                settingsError.value = err.message
            })
    }

    // Init bridge
    if (bridge && !import.meta.server) {
        onMounted(() => {
            get?.then(({ data }) => {
                useStoryblokBridge(
                    data.story.id,
                    (evStory) => {
                        settingsData.value = evStory.content
                        refreshKey.value = (Math.random() + 1)
                            .toString(36)
                            .substring(7)
                    },
                    { preventClicks: true, resolveLinks: 'url' }
                )
            })
        })
    }

    return { settings, refreshKey }
}
