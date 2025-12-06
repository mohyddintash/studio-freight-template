<template>
    <sandbox-slide class="sandbox-slides-code-example">
        <p>{{ counter }}</p>
        <button @click="counter++">Increment</button>

        <h6>See context pullout to the right</h6>

        <template v-slot:context>
            <h2>Code Slide</h2>

            <p>
                This is a slide with code, where I can experiment with ideas and
                create rough sketches in my familiar environment.
            </p>
            <sandbox-media src="/sandbox/OG.png" />
            <p>
                Etiam lectus dolor, elementum ac bibendum ut, congue id lacus.
                Integer in convallis lacus. Curabitur tristique interdum
                suscipit. Vestibulum pellentesque, magna sed venenatis sagittis,
                tortor arcu ultricies diam, nec tincidunt risus mi ac neque.
                Vestibulum rutrum, lacus quis condimentum facilisis, sapien diam
                placerat quam, vel congue tortor neque vitae orci. Suspendisse
                at turpis eget orci aliquam vehicula. Donec velit quam, aliquam
                et semper nec, sodales ac urna. In lobortis finibus luctus.
                Phasellus tempus semper risus vel scelerisque. Cras sodales
                placerat nisi.
            </p>
            <p>
                Etiam lectus dolor, elementum ac bibendum ut, congue id lacus.
                Integer in convallis lacus. Curabitur tristique interdum
                suscipit. Vestibulum pellentesque, magna sed venenatis sagittis,
                tortor arcu ultricies diam, nec tincidunt risus mi ac neque.
                Vestibulum rutrum, lacus quis condimentum facilisis, sapien diam
                placerat quam, vel congue tortor neque vitae orci. Suspendisse
                at turpis eget orci aliquam vehicula. Donec velit quam, aliquam
                et semper nec, sodales ac urna. In lobortis finibus luctus.
                Phasellus tempus semper risus vel scelerisque. Cras sodales
                placerat nisi.
            </p>
            <sandbox-media video="/sandbox/drake.mp4" />
            <p>
                Etiam lectus dolor, elementum ac bibendum ut, congue id lacus.
                Integer in convallis lacus. Curabitur tristique interdum
                suscipit. Vestibulum pellentesque, magna sed venenatis sagittis,
                tortor arcu ultricies diam, nec tincidunt risus mi ac neque.
                Vestibulum rutrum, lacus quis condimentum facilisis, sapien diam
                placerat quam, vel congue tortor neque vitae orci. Suspendisse
                at turpis eget orci aliquam vehicula. Donec velit quam, aliquam
                et semper nec, sodales ac urna. In lobortis finibus luctus.
                Phasellus tempus semper risus vel scelerisque. Cras sodales
                placerat nisi.
            </p>
            <p>
                Etiam lectus dolor, elementum ac bibendum ut, congue id lacus.
                Integer in convallis lacus. Curabitur tristique interdum
                suscipit. Vestibulum pellentesque, magna sed venenatis sagittis,
                tortor arcu ultricies diam, nec tincidunt risus mi ac neque.
                Vestibulum rutrum, lacus quis condimentum facilisis, sapien diam
                placerat quam, vel congue tortor neque vitae orci. Suspendisse
                at turpis eget orci aliquam vehicula. Donec velit quam, aliquam
                et semper nec, sodales ac urna. In lobortis finibus luctus.
                Phasellus tempus semper risus vel scelerisque. Cras sodales
                placerat nisi.
            </p>
            <p>
                Etiam lectus dolor, elementum ac bibendum ut, congue id lacus.
                Integer in convallis lacus. Curabitur tristique interdum
                suscipit. Vestibulum pellentesque, magna sed venenatis sagittis,
                tortor arcu ultricies diam, nec tincidunt risus mi ac neque.
                Vestibulum rutrum, lacus quis condimentum facilisis, sapien diam
                placerat quam, vel congue tortor neque vitae orci. Suspendisse
                at turpis eget orci aliquam vehicula. Donec velit quam, aliquam
                et semper nec, sodales ac urna. In lobortis finibus luctus.
                Phasellus tempus semper risus vel scelerisque. Cras sodales
                placerat nisi.
            </p>
        </template>
    </sandbox-slide>
</template>

<script setup>
const counter = ref(0)
</script>

<style lang="scss">
.sandbox-slides-code-example {
    > button {
        display: block;
    }
    h6 {
        margin-top: desktop-vw(30px);
    }
}
</style>
