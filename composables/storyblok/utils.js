import generateHead from '~/libs/generateHead'
import { useSbRichtext } from '~/libs/storyblok/richtext'
import _get from 'lodash/get'

// ---- SET HEAD ----
export const useStoryblokHead = (page = {}) => {
    const { settings } = useSettings()
    const pageSEO = _get(unref(page), 'content.seo[0]')
    const settingsSEO = settings.value?.seo?.[0] || {}

    const seoTitle = computed(() => {
        const pageTitle = pageSEO?.title
        const settingsTitle = settingsSEO?.title
        return pageTitle || settingsTitle || ''
    })
    const seoDescription = computed(() => {
        const pageDescription = pageSEO?.description
        const settingsDescription = settingsSEO?.description
        return pageDescription || settingsDescription || ''
    })
    const seoImage = computed(() => {
        const pageImg = pageSEO?.og_image?.filename
        const settingsImg = settingsSEO?.og_image?.filename
        return pageImg || settingsImg
    })

    useHead(generateHead(seoTitle.value, seoDescription.value, seoImage.value))
}

// ---- UTILITIES ----
export const useUnwrapBlok = (blokIn) => {
    return Array.isArray(blokIn) ? blokIn[0] : blokIn
}
export const useRichText = (resolvers) => {
    return useSbRichtext(resolvers)
}
