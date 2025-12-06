<template>
    <sandbox-slide class="sandbox-slides-figma-example">
        <sandbox-figma
            url="https://www.figma.com/file/vgPJG5H8ue4I3ulaElRAVm/Dev-Sandbox?type=design&node-id=1-7&mode=design&t=fFbHttEJy5zDeBlZ-0"
        />

        <template v-slot:context>
            <h2>Figma Slide</h2>

            <p>
                I can use this slide to embed Figma pages if in case I want to
                quickly mock something up that might be too time consuming to
                code.
            </p>
        </template>
    </sandbox-slide>
</template>

<script setup></script>
