export const resolveLink = (link) => {
    if (!link) return
    if (typeof link === String) return link

    let finalLink

    if (link.linktype === 'url' || link.linktype === 'asset') {
        finalLink = link.url
    } else if (link.linktype === 'email') {
        finalLink = `mailto:${link.email}`
    } else if (link.linktype === 'story') {
        const storyURL = link.story?.url?.length
            ? link.story.url
            : link.cached_url
        finalLink = `${storyURL.charAt(0) === '/' ? '' : '/'}${storyURL}`
    }

    if (link.anchor) {
        finalLink += `#${link.anchor}`
    }

    return finalLink
}
