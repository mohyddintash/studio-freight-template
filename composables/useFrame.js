import Tempus from 'tempus'

export const useFrame = (callback, priority) => {
    onMounted(() => {
        if (callback) {
            Tempus.add(callback, priority)
        }
    })
    onBeforeUnmount(() => Tempus.remove(callback))
}
