export default defineNuxtPlugin(async () => {
    // Ensure we have settings
    const { settings, refreshKey } = useSettings()
    await settings.promise
})
