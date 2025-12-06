// Font loading
export const useFontsLoading = () => useState('fontsLoading', () => true)
export const useFontsLoaded = () => useState('fontsLoaded', () => false)

// Switchboard
export const useStatsOn = () => useState('statsOn', () => false)
export const useGridOn = () => useState('gridOn', () => false)

// Theme
export const useTheme = () => useState('theme', () => 'light')

// States
