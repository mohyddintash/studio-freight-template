export default (imgSrc) => {
    const strippedAspect = computed(() => {
        return imgSrc.split('/')[5]
    })
    const width = computed(() => {
        return strippedAspect.value?.split('x')[0] || 0
    })
    const height = computed(() => {
        return strippedAspect.value?.split('x')[1] || 0
    })
    const ratio = computed(() => {
        return height.value / width.value
    })

    return {
        width,
        height,
        ratio,
    }
}
