export default (z) => {
    const { camera } = useTresContext()

    const fov = computed(() => {
        return camera.value.fov
    })
    const aspect = computed(() => {
        return camera.value.aspect
    })
    const height = computed(() => {
        const vRadians = (fov.value * Math.PI) / 180
        return 2 * Math.tan(vRadians / 2) * Math.abs(z)
    })
    const width = computed(() => {
        return height.value * aspect.value
    })

    return {
        width,
        height,
    }
}
