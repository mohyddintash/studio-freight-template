import { generateShades } from './utils'

const colors = generateShades({
    black: '#000000',
    white: '#ffffff',
    blue: '#457DB6',
})

const themes = {
    light: {
        bg: colors.white,
        fg: colors.black,
        contrast: colors.blue,
    },
    dark: {
        bg: colors.black,
        fg: colors.white,
        contrast: colors.blue,
    },
}

const breakpoints = {
    mobile: 800,
}

const viewports = {
    mobile: {
        width: 375,
        height: 812,
    },
    desktop: {
        width: 1440,
        height: 816,
    },
}

export { colors, themes, breakpoints, viewports }

export default {
    colors,
    themes,
    breakpoints,
    viewports,
}
