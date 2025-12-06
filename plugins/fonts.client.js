import loadFonts from '@fuzzco/font-loader'

export default defineNuxtPlugin(async () => {
    const fontsLoaded = useFontsLoaded()
    const fontsLoading = useFontsLoading()
    try {
        fontsLoading.value = true
        await loadFonts([
            {
                name: 'Fragment Mono',
                weights: [400],
                styles: ['normal', 'italic'],
            },
        ])
        fontsLoading.value = false
        fontsLoaded.value = true
    } catch (err) {
        console.log('Error loading fonts: ', err)
        fontsLoading.value = false
        fontsLoaded.value = true
    }
})
