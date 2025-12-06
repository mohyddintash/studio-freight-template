<template>
    <sandbox-slide class="sandbox-slides-content-example" data-lenis-prevent>
        <sandbox-content>
            <template v-slot:left>
                <h2>Content Slide</h2>
            </template>
        </sandbox-content>
        <sandbox-content>
            <template v-slot:left>
                <p>
                    This is a slide where I can write up some content. It could
                    be useful in explaining a concept more in depth or doing a
                    study on some existing websites, media, etc.
                </p>
                <p>
                    <a href="https://google.com" target="_blank">Link</a> dolor,
                    elementum ac bibendum ut, congue id lacus. Integer in
                    convallis lacus. Curabitur tristique interdum suscipit.
                    Vestibulum pellentesque, magna sed venenatis sagittis,
                    tortor arcu ultricies diam, nec tincidunt risus mi ac neque.
                    Vestibulum rutrum, lacus quis condimentum facilisis, sapien
                    diam placerat quam, vel congue tortor neque vitae orci.
                    Suspendisse at turpis eget orci aliquam vehicula. Donec
                    velit quam, aliquam et semper nec, sodales ac urna. In
                    lobortis finibus luctus. Phasellus tempus semper risus vel
                    scelerisque. Cras sodales placerat nisi.
                </p>
            </template>

            <template v-slot:right>
                <p>Some side text</p>
            </template>
        </sandbox-content>

        <sandbox-content>
            <template v-slot:left>
                <h3>Another Header</h3>
                <p>
                    Etiam lectus dolor, elementum ac bibendum ut, congue id
                    lacus. Integer in convallis lacus. Curabitur tristique
                    interdum suscipit. Vestibulum pellentesque, magna sed
                    venenatis sagittis, tortor arcu ultricies diam, nec
                    tincidunt risus mi ac neque. Vestibulum rutrum, lacus quis
                    condimentum facilisis, sapien diam placerat quam, vel congue
                    tortor neque vitae orci. Suspendisse at turpis eget orci
                    aliquam vehicula. Donec velit quam, aliquam et semper nec,
                    sodales ac urna. In lobortis finibus luctus. Phasellus
                    tempus semper risus vel scelerisque. Cras sodales placerat
                    nisi.
                </p>
                <sandbox-media src="/sandbox/OG.png" />
                <h4>Header Four</h4>
                <p>
                    Etiam lectus dolor, elementum ac bibendum ut, congue id
                    lacus. Integer in convallis lacus. Curabitur tristique
                    interdum suscipit. Vestibulum pellentesque, magna sed
                    venenatis sagittis, tortor arcu ultricies diam, nec
                    tincidunt risus mi ac neque. Vestibulum rutrum, lacus quis
                    condimentum facilisis, sapien diam placerat quam, vel congue
                    tortor neque vitae orci. Suspendisse at turpis eget orci
                    aliquam vehicula. Donec velit quam, aliquam et semper nec,
                    sodales ac urna. In lobortis finibus luctus. Phasellus
                    tempus semper risus vel scelerisque. Cras sodales placerat
                    nisi.
                </p>
                <ul>
                    <li>First item</li>
                    <li>Second item</li>
                    <li>Third item</li>
                </ul>
            </template>

            <template v-slot:right>
                <sandbox-media src="/sandbox/OG.png" />
                <sandbox-media video="/sandbox/drake.mp4" />
            </template>
        </sandbox-content>

        <sandbox-content>
            <template v-slot:left>
                <h5>Header Five</h5>
                <p>
                    Etiam lectus dolor, elementum ac bibendum ut, congue id
                    lacus. Integer in convallis lacus. Curabitur tristique
                    interdum suscipit. Vestibulum pellentesque, magna sed
                    venenatis sagittis, tortor arcu ultricies diam, nec
                    tincidunt risus mi ac neque. Vestibulum rutrum, lacus quis
                    condimentum facilisis, sapien diam placerat quam, vel congue
                    tortor neque vitae orci. Suspendisse at turpis eget orci
                    aliquam vehicula. Donec velit quam, aliquam et semper nec,
                    sodales ac urna. In lobortis finibus luctus. Phasellus
                    tempus semper risus vel scelerisque. Cras sodales placerat
                    nisi.
                </p>
                <ol>
                    <li>First item</li>
                    <li>Second item</li>
                    <li>Third item</li>
                </ol>
                <h6>Header Six</h6>
                <p>
                    Etiam lectus dolor, elementum ac bibendum ut, congue id
                    lacus. Integer in convallis lacus. Curabitur tristique
                    interdum suscipit. Vestibulum pellentesque, magna sed
                    venenatis sagittis, tortor arcu ultricies diam, nec
                    tincidunt risus mi ac neque. Vestibulum rutrum, lacus quis
                    condimentum facilisis, sapien diam placerat quam, vel congue
                    tortor neque vitae orci. Suspendisse at turpis eget orci
                    aliquam vehicula. Donec velit quam, aliquam et semper nec,
                    sodales ac urna. In lobortis finibus luctus. Phasellus
                    tempus semper risus vel scelerisque. Cras sodales placerat
                    nisi.
                </p>
            </template>

            <template v-slot:right>
                <a href="https://studiofreight.com" target="_blank"
                    >Studio Freight</a
                >
            </template>
        </sandbox-content>
    </sandbox-slide>
</template>

<script setup></script>

<style lang="scss">
.sandbox-slides-content-example {
    display: block;
    padding-top: calc(var(--header-height) + desktop-vw(50px));
    padding-bottom: desktop-vw(50px);
    overflow: auto;
}
</style>
