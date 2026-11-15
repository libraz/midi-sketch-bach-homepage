import { computed, onMounted, onUnmounted, type Ref, ref, watch } from 'vue'
import { useBachGeneration } from '@/composables/useBachGeneration'
import { useBachPlayer } from '@/composables/useBachPlayer'
import { type FormCategory, INSTRUMENT_NAMES, INSTRUMENT_OPTIONS } from '@/data/bachDemoOptions'
import { getFormPreset } from '@/data/formPresets'
import { useBachStore } from '@/stores/useBachStore'
import { formatKeyName } from '@/utils/keyName'
import { barTicks, timeSignatureAtTick, totalBars } from '@/utils/tempoMap'

export function useBachDemoController(
  t: (key: string, params?: Record<string, string>) => string,
  locale: Ref<string>,
) {
  const generation = useBachGeneration()
  const player = useBachPlayer()
  const store = useBachStore()

  const showSettings = ref(false)
  const activeCategory = ref<FormCategory>('organ')
  const isLoading = ref(true)
  const isRegenerating = ref(false)

  const currentInstrumentName = computed(() => INSTRUMENT_NAMES[store.config.instrument] ?? 'organ')

  const playLabel = computed(() => {
    if (isLoading.value) return t('demo.loading')
    if (generation.isGenerating.value) return t('demo.generating')
    if (player.isPlaying.value) return t('demo.pause')
    return t('demo.play')
  })

  /** Title of the generated piece: localized form name plus key, e.g. "Fugue in C major". */
  const pieceTitle = computed(() => {
    const data = store.eventData.value
    const formId = store.lastGenConfig.value?.form
    if (!data || formId === undefined) return ''
    const preset = getFormPreset(formId)
    const form = preset ? t(preset.displayKey) : data.form
    return t('demo.pieceTitle', { form, key: formatKeyName(data.key, locale.value) })
  })

  /** Bar count, tempo and seed of the generated piece; the seed reproduces it. */
  const pieceMeta = computed(() => {
    const data = store.eventData.value
    if (!data) return []
    return [
      t('demo.bars', { n: String(totalBars(data, data.total_ticks || 1)) }),
      `${data.bpm} BPM`,
      t('demo.seedLabel', { seed: String(data.seed) }),
    ]
  })

  /**
   * The engine rejects an instrument or subject character the form was not
   * written for, so both pickers offer only what the current form accepts.
   */
  const characterOptions = computed(() => {
    // The WASM module is not reactive; reading isLoading re-evaluates this once it is ready.
    if (isLoading.value) return []
    const excluded = new Set(getFormPreset(store.config.form)?.excludedCharacters ?? [])
    const chars = generation.getCharacters()
    return chars
      .filter(
        (c: { name: string; display?: string }) =>
          !excluded.has((c.display || c.name).toLowerCase()),
      )
      .map((c: { id: number; name: string; display?: string }) => ({
        id: c.id,
        label: c.display || c.name,
      }))
  })

  const instrumentOptions = computed(() => {
    const allowed = getFormPreset(store.config.form)?.instruments
    return INSTRUMENT_OPTIONS.map(inst => ({
      ...inst,
      disabled: allowed ? !allowed.includes(INSTRUMENT_NAMES[inst.id]) : false,
    }))
  })

  const configDirty = computed(() => {
    if (!store.isGenerated.value) return false
    return store.isConfigDirty()
  })

  watch(
    () => [
      store.config.form,
      store.config.key,
      store.config.isMinor,
      store.config.bpm,
      store.config.character,
      store.config.instrument,
      store.config.scale,
    ],
    () => {
      if (player.isPlaying.value || player.isPaused.value) {
        player.stop()
      }
    },
  )

  /** Space play/pause, ←/→ one bar, Home to the top — skipped while a control owns the key. */
  function handleKeydown(e: KeyboardEvent) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
    const target = e.target as HTMLElement | null
    if (target?.closest('input, textarea, select, button, a, [contenteditable]')) return

    const data = store.eventData.value
    if (e.key === ' ') {
      e.preventDefault()
      handlePlay()
    } else if (e.key === 'Home' && data) {
      e.preventDefault()
      handleRestart()
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && data) {
      e.preventDefault()
      const tick = player.currentTick.value
      const { perBar } = barTicks(timeSignatureAtTick(tick, data))
      const target = tick + (e.key === 'ArrowRight' ? perBar : -perBar)
      handleSeek(Math.max(0, Math.min(target, data.total_ticks - 1)))
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
    const initWasm = async () => {
      try {
        await generation.initialize()
      } catch (e) {
        console.error('WASM initialization failed:', e)
      } finally {
        isLoading.value = false
      }
    }

    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(() => {
        initWasm()
      })
    } else {
      setTimeout(() => {
        initWasm()
      }, 100)
    }
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown)
    player.stop()
    store.setGenerated(false)
    store.setEventData(null)
    store.lastGenConfig.value = null
  })

  async function doGenerate(): Promise<boolean> {
    try {
      const bachConfig = store.toBachConfig()
      const eventData = await generation.generate(bachConfig)
      store.setEventData(eventData)
      store.setGenerated(true)
      store.snapshotConfig()
      return true
    } catch (e) {
      console.error('Generation failed:', e)
      return false
    }
  }

  async function handlePlay() {
    if (isLoading.value || generation.isGenerating.value) return

    if (player.isPlaying.value) {
      player.pause()
      return
    }

    try {
      await player.ensureAudioContext()

      if (player.isPaused.value && !configDirty.value) {
        await player.resume()
      } else if (!store.isGenerated.value || configDirty.value) {
        const ok = await doGenerate()
        if (ok && store.eventData.value) {
          await player.play(store.eventData.value, 0, currentInstrumentName.value)
        }
      } else if (store.eventData.value) {
        await player.play(store.eventData.value, 0, currentInstrumentName.value)
      }
    } catch (e) {
      console.error('Playback failed:', e)
      player.stop()
    }
  }

  function handleStop() {
    player.stop()
  }

  async function handleRegenerate() {
    if (generation.isGenerating.value) return

    isRegenerating.value = true
    const resumeTick = player.currentTick.value
    player.stop()

    try {
      await player.ensureAudioContext()

      const prevSeed = store.config.seed
      store.config.seed = 0

      const ok = await doGenerate()
      store.config.seed = prevSeed

      if (ok && store.eventData.value) {
        const fromTick = Math.min(resumeTick, store.eventData.value.total_ticks)
        await player.play(store.eventData.value, fromTick, currentInstrumentName.value)
      }
    } catch (e) {
      console.error('Regeneration failed:', e)
      player.stop()
    } finally {
      isRegenerating.value = false
    }
  }

  function selectForm(formId: number) {
    store.config.form = formId

    const preset = getFormPreset(formId)
    if (preset) {
      const instId = INSTRUMENT_OPTIONS.find(
        i => INSTRUMENT_NAMES[i.id] === preset.defaultInstrument,
      )?.id
      if (instId !== undefined) {
        store.config.instrument = instId
      }
      store.config.bpm = preset.defaultBpm
      activeCategory.value = preset.category
    }

    // Fall back to the first accepted character when the form forbids the
    // one that was selected for the previous form.
    if (!characterOptions.value.some(c => c.id === store.config.character)) {
      store.config.character = characterOptions.value[0]?.id ?? 0
    }
  }

  /** Return the playhead to the beginning and play from the top. */
  async function handleRestart() {
    if (!store.eventData.value) return
    await handleSeek(0)
  }

  async function handleSeek(targetTick: number) {
    if (!store.eventData.value) return

    try {
      await player.ensureAudioContext()
      player.stop()
      await player.play(store.eventData.value, targetTick, currentInstrumentName.value)
    } catch (e) {
      console.error('Seek failed:', e)
    }
  }

  function handleDownload() {
    if (!store.isGenerated.value) return
    generation.downloadMidi()
  }

  return {
    activeCategory,
    characterOptions,
    configDirty,
    generation,
    handleDownload,
    handlePlay,
    handleRegenerate,
    handleRestart,
    handleSeek,
    handleStop,
    instrumentOptions,
    isLoading,
    isRegenerating,
    pieceMeta,
    pieceTitle,
    player,
    playLabel,
    selectForm,
    showSettings,
    store,
  }
}
