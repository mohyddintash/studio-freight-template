import _throttle from 'lodash/throttle'

export default (canvas, container, onResize) => {
    const ctx = ref(null)

    const { width: wWidth, height: wHeight } = useWindowSize()

    const containerSize = container
        ? useElementBounding(container)
        : { width: ref(0), height: ref(0), top: ref(0), left: ref(0) }

    const width = computed(() =>
        container?.value ? containerSize.width.value : wWidth.value
    )
    const height = computed(() =>
        container?.value ? containerSize.height.value : wHeight.value
    )

    onMounted(() => {
        canvas.value.width = width.value
        canvas.value.height = height.value

        ctx.value = canvas.value.getContext('2d')
    })

    watchEffect(
        _throttle(() => {
            if (canvas.value) {
                canvas.value.width = width.value
                canvas.value.height = height.value

                onResize?.()
            }
        }, 100)
    )

    return {
        ctx,
        width,
        height,
        top: containerSize.top,
        left: containerSize.left,
    }
}
