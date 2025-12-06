export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.directive('intersect', {
        mounted(el, binding) {
            const shouldUpdate = ref(true)

            useIntersectionObserver(
                el,
                ([{ isIntersecting }]) => {
                    if (shouldUpdate.value) {
                        if (isIntersecting) {
                            el.classList.add('intersected')
                            binding.value?.callback?.()

                            if (binding.arg === 'once') {
                                shouldUpdate.value = false
                            }
                        } else {
                            el.classList.remove('intersected')
                        }
                    }
                },
                {
                    threshold: binding.value?.threshold || 0,
                    rootMargin: binding.value?.rootMargin || '0px',
                }
            )
        },
        getSSRProps() {
            return {}
        },
    })
})
