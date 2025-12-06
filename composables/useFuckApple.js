export default () => {
    const fuckIOS = ref(false)
    const fuckSafari = ref(false)

    const detectIOS = () => {
        const userAgent = window.navigator.userAgent.toLowerCase()
        return /iphone|ipad|ipod/.test(userAgent)
    }
    const detectSafari = () => {
        const ua = navigator.userAgent.toLowerCase()
        return (
            ua.includes('safari') &&
            !ua.includes('chrome') &&
            !ua.includes('android')
        )
    }

    onMounted(() => {
        fuckIOS.value = detectIOS()
        fuckSafari.value = detectSafari()
    })

    return { fuckIOS, fuckSafari }
}
