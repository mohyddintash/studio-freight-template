export default defineNuxtPlugin(async () => {
    // Ensure we have settings
    const { settings } = useJsonSettings(false)
    await settings.promise
})
