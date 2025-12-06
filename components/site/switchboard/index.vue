<template>
    <div
        v-if="state.visible"
        :class="['site-orchestra theme-dark', { open: open }]"
    >
        <button @click="open = !open" :class="['toggle', { open: open }]">
            <div class="handle">
                <div class="line top" />
                <div class="line bottom" />
            </div>
        </button>

        <div class="tools">
            <!-- <div class="tool-toggle">
                <p>Theatre</p>

                <site-switchboard-toggle v-model="theatreToggle" />
            </div> -->
            <div class="tool-toggle">
                <p>Stats</p>

                <site-switchboard-toggle v-model="statsToggle" />
            </div>
            <div class="tool-toggle">
                <p>Grid</p>

                <site-switchboard-toggle v-model="gridToggle" />
            </div>
            <nuxt-link class="sandbox-link" :to="linkURL">{{
                linkText
            }}</nuxt-link>
        </div>
    </div>
</template>

<script setup>
/**
 * TODO
 * - Create plugin infrastructure, so we can define a
 * toggleOn method and toggleOff method for anything
 */

//  Orchestra folder in either libs or composables
//  index.js exports all plugins in array
//  array is passed to component from default
//  const {plugins} = defineProps({plugins: Array})

const { $storage } = useNuxtApp()
const { shift, alt, meta, o } = useMagicKeys()
// const { toggleStudio } = useTheatre()
const statsOn = useStatsOn()
const gridOn = useGridOn()

const state = ref({ visible: false, tools: {} })
const open = ref(false)
// const theatreToggle = ref(false)
const statsToggle = ref(false)
const gridToggle = ref(false)

onMounted(async () => {
    const storagestate = $storage.getItem('switchboard')
    if (!storagestate) return

    state.value = JSON.parse(storagestate)

    await new Promise((res) => setTimeout(res, 100))
    // if (state.value.tools['theatre']) {
    //     theatreToggle.value = true
    //     toggleStudio(true)
    // }
    if (state.value.tools['stats']) {
        statsToggle.value = true
        statsOn.value = true
    }
    if (state.value.tools['grid']) {
        gridToggle.value = true
        gridOn.value = true
    }
})

// Open with magic keys
watchEffect(() => {
    if (shift.value && (alt.value || meta.value) && o.value) {
        state.value.visible = !state.value.visible
    }
})

// Sync local state with storage
watch(
    state,
    (s) => {
        if (s) {
            $storage.setItem('switchboard', JSON.stringify(s))
        }
    },
    { deep: true }
)

// watch(theatreToggle, (value) => {
//     if (!state.value.tools) state.value.tools = {}

//     toggleStudio(value)
//     state.value.tools['theatre'] = value
// })
watch(statsToggle, (value) => {
    if (!state.value.tools) state.value.tools = {}

    statsOn.value = value
    state.value.tools['stats'] = value
})
watch(gridToggle, (value) => {
    if (!state.value.tools) state.value.tools = {}

    gridOn.value = value
    state.value.tools['grid'] = value
})

const route = useRoute()
const linkText = computed(() => {
    return route.name === 'sandbox' ? 'Home' : 'Sandbox'
})
const linkURL = computed(() => {
    return route.name === 'sandbox' ? '/' : '/sandbox'
})
</script>

<style lang="scss">
.site-orchestra {
    position: fixed;
    top: 20vh;
    right: 0;
    transform: translateX(100%);
    transition: transform 400ms var(--ease-out-expo);
    background: var(--theme-bg);
    color: var(--theme-fg);

    &.open {
        transform: none;
    }

    .toggle {
        display: block;
        position: absolute;
        top: 0;
        left: 0;
        transform: translateX(calc(-100% + 1px));
        border: 1px solid var(--theme-fg);
        padding: desktop-vw(5px) desktop-vw(5px);
        border-radius: 5px 0 0 5px;
        cursor: pointer;
        background: var(--theme-bg);
        --handle-size: #{desktop-vw(12px)};

        .handle {
            width: var(--handle-size);
            height: var(--handle-size);
            position: relative;
        }
        .line {
            width: var(--handle-size);
            height: 1px;
            background: var(--theme-fg);
            position: absolute;
            left: 0;
            transition: top 400ms, transform 400ms;

            &.top {
                top: calc(25% - 1px);
            }
            &.bottom {
                top: calc(75% - 1px);
            }
        }
        &.open {
            .line {
                &.top {
                    top: 50%;
                    transform: rotate(45deg);
                }
                &.bottom {
                    top: 50%;
                    transform: rotate(-45deg);
                }
            }
        }
    }

    .tools {
        border: 1px solid var(--theme-fg);
        border-bottom-left-radius: 5px;
        width: desktop-vw(200px);
        padding: desktop-vw(20px);
        display: flex;
        flex-direction: column;
        gap: desktop-vw(10px);

        .tool-toggle {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
    }

    .sandbox-link {
        margin-top: 2em;
        text-decoration: underline;
    }
}
</style>
