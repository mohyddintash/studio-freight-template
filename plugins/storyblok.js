export default defineNuxtPlugin(async () => {
    // Ensure we have settings
    const { settings } = useSettings(false)
    await settings.promise
})
