import { viewports } from '~/libs/config'

export default (desktopSize, mobileSize) => {
    const { width: wWidth, height: wHeight } = useWindowSize()

    // Desktop
    const dvw = computed(
        () => (desktopSize / viewports.desktop.width) * wWidth.value
    )
    const dvh = computed(
        () => (desktopSize / viewports.desktop.height) * wHeight.value
    )

    // Mobile
    const mvw = computed(
        () =>
            ((mobileSize || desktopSize) / viewports.mobile.width) *
            wWidth.value
    )
    const mvh = computed(
        () =>
            ((mobileSize || desktopSize) / viewports.mobile.height) *
            wHeight.value
    )

    return {
        dvw,
        dvh,
        mvw,
        mvh,
        wWidth,
        wHeight,
    }
}
