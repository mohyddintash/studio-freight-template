export default (title, description, image) => {
    return {
        title,
        meta: [
            {
                hid: 'description',
                name: 'description',
                content: description,
            },
            {
                hid: 'og:description',
                property: 'og:description',
                content: description,
            },
            {
                hid: 'og:image',
                property: 'og:image',
                content: image,
            },
            {
                hid: 'og:title',
                property: 'og:title',
                content: title,
            },
            {
                hid: 'og:type',
                property: 'og:type',
                content: 'website',
            },
            {
                hid: 'twitter:description',
                name: 'twitter:description',
                content: description,
            },
            {
                hid: 'twitter:title',
                name: 'twitter:title',
                content: title,
            },
            {
                hid: 'twitter:image',
                name: 'twitter:image',
                content: title,
            },
            {
                hid: 'twitter:card',
                name: 'twitter:card',
                content: 'summary_large_image',
            },
        ],
    }
}
