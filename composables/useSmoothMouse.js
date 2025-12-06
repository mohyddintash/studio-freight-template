import gsap from 'gsap/all'

export default (
    options = {
        normalize: false,
        gsap: { duration: 0.3, ease: 'expo.out' },
    }
) => {
    const { x: mx, y: my } = useMouse()
    const { width: winWidth, height: winHeight } = useWindowSize()
    const lenis = useLenis()

    const x = ref(0)
    const y = ref(0)

    watchEffect(() => {
        const scroll = import.meta.server ? 0 : lenis.value.scroll
        const toX = options.normalize ? mx.value / winWidth.value : mx.value
        const toY = options.normalize
            ? (my.value - scroll) / winHeight.value
            : my.value

        gsap.to(x, { value: toX, ...options.gsap })
        gsap.to(y, { value: toY, ...options.gsap })
    })

    return { x, y }
}
