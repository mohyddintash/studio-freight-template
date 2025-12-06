export default (url) => {
    const loading = ref(false)
    const success = ref(false)
    const error = ref('')

    const submit = async (headers, body) => {
        loading.value = true

        try {
            await $fetch(url, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(body),
            })

            success.value = true
            error.value = ''
        } catch (err) {
            console.error(err)
            error.value = err.toString().split('Error: ')[1]
        }

        await new Promise((res) => setTimeout(res, 100))
        loading.value = false
    }

    return {
        loading,
        success,
        error,
        submit,
    }
}
