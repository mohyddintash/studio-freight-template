import { useLoadLocalJson } from './utils'

const settingsData = ref({})
const settingsError = ref(null)
let settingsPromise

const settings = Object.defineProperties(settingsData, {
    error: { get: () => settingsError.value },
    data: { get: () => settingsData.value },
    promise: { get: () => settingsPromise },
})

export const useJsonSettings = (settingsSlug = 'global') => {
    const localJsonPath = `data/${settingsSlug}.json`

    // Fetch settings if it isn't already there
    if (!settingsData.value?._uid && !settingsPromise) {
        console.log('🔍 Loading settings from local JSON:', localJsonPath)

        const fetchSettings = async () => {
            try {
                const local = await useLoadLocalJson(localJsonPath)
                if (local?.story?.content) {
                    console.log(
                        '✅ Successfully loaded settings from local JSON'
                    )
                    settingsData.value = local.story.content
                    return local.story.content
                } else if (local?.content) {
                    // Handle case where content is at root level
                    console.log(
                        '✅ Successfully loaded settings from local JSON (root level)'
                    )
                    settingsData.value = local.content
                    return local.content
                } else if (local) {
                    console.log(
                        "⚠️ JSON loaded but no 'story.content' or 'content' property found"
                    )
                    console.log('📄 Available properties:', Object.keys(local))
                    // Use the whole object as fallback
                    settingsData.value = local
                    return local
                }

                console.error(
                    '❌ Failed to load settings from local JSON:',
                    localJsonPath
                )
                throw new Error(`Settings not found in vault: ${settingsSlug}`)
            } catch (err) {
                console.error('❌ Error loading settings:', err.message)
                settingsError.value = err.message
                throw err
            }
        }

        settingsPromise = fetchSettings()
            .then((data) => {
                settingsData.value = data
                return data
            })
            .catch((err) => {
                console.log('Error getting JSON settings: ', err)
                settingsError.value = err.message
                throw err
            })
    }

    return { settings }
}
