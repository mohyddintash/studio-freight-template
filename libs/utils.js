import gsap from 'gsap/all'

// Split array into n number of columns
export const splitArrayToColumns = (array, columns) => {
    let result = new Array(columns).fill().map(() => [])

    for (let i = 0; i < array.length; i++) {
        result[i % columns].push(array[i])
    }

    return result
}

// Generates opacity shades for all theme colors
export const generateShades = (colors) => {
    const result = {}

    for (const [key, value] of Object.entries(colors)) {
        result[key] = value

        for (let i = 0; i <= 19; i++) {
            const split = gsap.utils.splitColor(value)
            const rgb = split.toString().replaceAll(',', ' ')
            const alpha = parseInt((((i / 20) * 0xff) / 255) * 100)

            result[`${key}-${i * 5}`] = `rgb(${rgb} / ${alpha}%)`
        }
    }

    return result
}
