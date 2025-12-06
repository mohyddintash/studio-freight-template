<template>
    <div class="webgl-canvas">
        <TresCanvas
            v-bind="{
                powerPreference: 'high-performance',
                alpha: true,
            }"
        >
            <TresPerspectiveCamera
                v-if="perspective"
                :position="[0, 0, 0]"
                :near="0.001"
                :far="1000"
            />
            <WebglOrthographicCamera v-else />
            <TresAmbientLight />
            <TresPointLight />

            <OrbitControls v-if="controls" />

            <tunnel.Out />
        </TresCanvas>
    </div>
</template>

<script setup>
const { controls, perspective } = defineProps({
    controls: Boolean,
    perspective: {
        type: Boolean,
        default: () => false,
    },
})

const tunnel = inject('webgl-tunnel')
</script>

<style lang="scss">
.webgl-canvas {
    @include fill;
    pointer-events: none;

    canvas {
        pointer-events: none !important;
    }
}
</style>
