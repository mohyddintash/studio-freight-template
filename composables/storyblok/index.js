// ---- PREVIEW ----
export const usePreview = () => {
    const { $preview } = useNuxtApp()
    return usePreviewMode({
        shouldEnable: () => $preview,
    })
}

export { useSettings } from './settings'
export {
    useAsyncStory,
    useStoryQuery,
    useGetAllStories,
    useStorySearch,
    useStoryblokTags,
} from './stories'
export { useJsonSettings } from './json-settings'
export {
    useJsonStory,
    useJsonStoryQuery,
    useJsonGetAllStories,
    useJsonStorySearch,
    useJsonStoryblokTags,
} from './json-stories'
export { useStoryblokHead, useRichText, useUnwrapBlok } from './utils'
