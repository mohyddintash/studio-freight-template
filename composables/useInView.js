export default (target, ops) => {
    const { once } = {
        once: true,
        ...ops,
    }

    const inView = ref(false)
    let stop = function () {}

    onMounted(() => {
        const { stop: stopIntersecting } = useIntersectionObserver(
            target,
            ([{ isIntersecting }]) => {
                inView.value = isIntersecting
                if (once && inView.value) {
                    stopIntersecting()
                }
            }
        )
        stop = stopIntersecting
    })

    onBeforeUnmount(() => stop())

    return { inView, stop }
}
