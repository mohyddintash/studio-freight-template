import generateHead from '~/libs/generateHead'
import { useSbRichtext } from '~/libs/storyblok/richtext'
import _get from 'lodash/get'

// ---- SET HEAD ----
export const useStoryblokHead = (page = {}) => {
    const { settings } = useJsonSettings()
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
// Load json data from local
export async function useLoadLocalJson(relativePath) {
    if (typeof window === 'undefined') {
        // Server-side: read from filesystem
        const fs = await import('fs/promises')
        const path = await import('path')
        const fullPath = path.join(process.cwd(), 'public', relativePath)
        console.log('📦 Reading JSON from Node:', fullPath)

        try {
            const fileContents = await fs.readFile(fullPath, 'utf-8')
            return JSON.parse(fileContents)
        } catch (err) {
            console.warn('❌ Failed to read local JSON in Node:', err.message)
            return null
        }
    } else {
        // Client-side: fetch from public folder
        const urlPath = '/' + relativePath.replace(/^\/+/, '')
        console.log('🌐 Fetching JSON in browser from:', urlPath)

        try {
            const res = await fetch(urlPath)
            if (!res.ok)
                throw new Error(`Fetch failed with status ${res.status}`)
            return await res.json()
        } catch (err) {
            console.warn(
                '❌ Failed to fetch local JSON in browser:',
                err.message
            )
            return null
        }
    }
}
