<template>
    <div class="torus-mouse">
        <tunnel.In>
            <TresMesh ref="torus" :position="[0, 0, 0]">
                <TresTorusKnotGeometry :args="[0.015, 0.005]" />
                <TresMeshLambertMaterial color="white" />
            </TresMesh>
        </tunnel.In>
    </div>
</template>

<script setup>
const tunnel = inject('webgl-tunnel')

const { x, y } = useSmoothMouse({ normalize: true })

const torus = shallowRef()
const { onLoop } = useRenderLoop()
onMounted(async () => {
    await nextTick()

    onLoop(() => {
        torus.value.rotation.x += 0.05
        torus.value.rotation.y += 0.05

        torus.value.position.x = x.value
        torus.value.position.y = y.value
    })
})
</script>
