export default defineNuxtPlugin(() => {
    return {
        provide: {
            storage: {
                getItem(item) {
                    if (process.client) {
                        return localStorage.getItem(item)
                    } else {
                        return undefined
                    }
                },
                setItem(item, value) {
                    if (process.client) {
                        return localStorage.setItem(item, value)
                    }
                },
            },
        },
    }
})
