import { mapRange, clamp } from '~/libs/math'

export const useScrollProgress = (el, callback, entry = 0.5, exit = 0.5) => {
    const { height, top } = useElementBounding(el)
    const { height: wHeight } = useWindowSize()

    const isIntersected = ref(false)
    useIntersectionObserver(el, ([{ isIntersecting }]) => {
        isIntersected.value = isIntersecting
    })

    useLenis(({ scroll }) => {
        if (!height.value || !wHeight.value) return
        if (!isIntersected.value) return

        const pageTop = scroll + top.value

        const start = pageTop - wHeight.value * entry
        const end = pageTop + height.value - wHeight.value * exit

        let progress = mapRange(start, end, Math.floor(scroll), 0, 1)
        progress = clamp(0, progress, 1)

        callback(progress)
    })
}
