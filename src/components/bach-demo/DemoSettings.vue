<script setup lang="ts">
import { ref } from 'vue'
import { SCALE_OPTIONS } from '@/data/bachDemoOptions'
import type { BachStoreConfig } from '@/stores/useBachStore'
import { KEY_NAMES } from '@/utils/midiUtils'

const props = defineProps<{
  characterOptions: Array<{ id: number; label: string }>
  instrumentOptions: Array<{ id: number; labelKey: string; disabled: boolean }>
  config: BachStoreConfig
  show: boolean
  t: (key: string) => string
}>()

const emit = defineEmits<{
  'update:show': [show: boolean]
  randomizeSeed: []
}>()

function readNumber(event: Event): number {
  return Number((event.target as HTMLInputElement).value)
}

const BPM_MIN = 40
const BPM_MAX = 200

/** Once the panel has finished opening, bring it fully into view. */
const panelRef = ref<HTMLElement | null>(null)
function handleCollapseEnd(e: TransitionEvent) {
  if (e.target !== e.currentTarget || !props.show) return
  panelRef.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}
</script>

<template>
  <section class="bach-demo__settings">
    <button
      class="settings-toggle"
      :class="{ 'settings-toggle--open': show }"
      :aria-expanded="show"
      @click="emit('update:show', !show)"
    >
      {{ show ? t('demo.hideSettings') : t('demo.showSettings') }}
      <svg
        class="settings-toggle__chevron"
        :class="{ 'settings-toggle__chevron--open': show }"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </button>

    <div
      class="settings-collapse"
      :class="{ 'settings-collapse--open': show }"
      :inert="!show"
      @transitionend="handleCollapseEnd"
    >
      <div class="settings-collapse__inner">
      <div ref="panelRef" class="settings-panel">
        <div class="settings-group">
          <label class="settings-label">{{ t('config.key') }}</label>
          <div class="key-buttons">
            <button
              v-for="(name, index) in KEY_NAMES"
              :key="index"
              class="key-btn"
              :class="{
                'key-btn--selected': config.key === index,
                'key-btn--black': [1, 3, 6, 8, 10].includes(index),
              }"
              @click="config.key = index"
            >
              {{ name }}
            </button>
          </div>
        </div>

        <div class="settings-group">
          <label class="settings-label">{{ t('config.minor') }} / {{ t('config.major') }}</label>
          <div class="seg">
            <button
              class="seg__btn"
              :class="{ 'seg__btn--active': config.isMinor }"
              @click="config.isMinor = true"
            >{{ t('config.minor') }}</button>
            <button
              class="seg__btn"
              :class="{ 'seg__btn--active': !config.isMinor }"
              @click="config.isMinor = false"
            >{{ t('config.major') }}</button>
          </div>
        </div>

        <div class="settings-group settings-group--full">
          <label class="settings-label">{{ t('config.instrument') }}</label>
          <div class="seg seg--wrap">
            <button
              v-for="inst in instrumentOptions"
              :key="inst.id"
              class="seg__btn"
              :class="{ 'seg__btn--active': config.instrument === inst.id }"
              :disabled="inst.disabled"
              @click="config.instrument = inst.id"
            >{{ t(inst.labelKey) }}</button>
          </div>
        </div>

        <div class="settings-group settings-group--full">
          <label class="settings-label">{{ t('config.character') }}</label>
          <div class="seg seg--wrap">
            <button
              v-for="char in characterOptions"
              :key="char.id"
              class="seg__btn"
              :class="{ 'seg__btn--active': config.character === char.id }"
              @click="config.character = char.id"
            >{{ char.label }}</button>
          </div>
        </div>

        <div class="settings-group settings-group--full">
          <label class="settings-label">{{ t('config.bpm') }}: {{ config.bpm }}</label>
          <input
            type="range"
            class="settings-slider"
            :value="config.bpm"
            :min="BPM_MIN"
            :max="BPM_MAX"
            :style="{ '--fill': `${((config.bpm - BPM_MIN) / (BPM_MAX - BPM_MIN)) * 100}%` }"
            step="1"
            @input="config.bpm = readNumber($event)"
          />
        </div>

        <div class="settings-group settings-group--full">
          <label class="settings-label">{{ t('config.scale') }}</label>
          <div class="seg">
            <button
              v-for="scale in SCALE_OPTIONS"
              :key="scale.id"
              class="seg__btn"
              :class="{ 'seg__btn--active': config.scale === scale.id }"
              @click="config.scale = scale.id"
            >{{ t(scale.labelKey) }}</button>
          </div>
        </div>

        <div class="settings-group settings-group--full">
          <label class="settings-label">{{ t('config.seed') }}</label>
          <div class="seed-row">
            <input
              type="number"
              class="settings-input seed-input"
              :value="config.seed"
              min="0"
              @input="config.seed = Math.max(0, readNumber($event))"
            />
            <button class="seed-random-btn" @click="emit('randomizeSeed')">
              {{ t('config.seedRandom') }}
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bach-demo__settings {
  width: 100%;
}

.settings-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.65rem 1rem;
  border: 1px solid rgba(100, 120, 170, 0.1);
  border-radius: 6px;
  background: rgba(26, 26, 34, 0.4);
  color: rgba(228, 224, 218, 0.45);
  font-family: 'DM Sans', system-ui, sans-serif;
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: all 0.2s ease;
}

.settings-toggle:hover {
  background: rgba(26, 26, 34, 0.6);
  color: rgba(228, 224, 218, 0.65);
}

.settings-toggle__chevron {
  width: 14px;
  height: 14px;
  transition: transform 0.3s ease;
  opacity: 0.6;
}

.settings-toggle__chevron--open {
  transform: rotate(180deg);
}

.settings-toggle--open {
  color: rgba(228, 224, 218, 0.7);
  border-color: rgba(100, 120, 170, 0.2);
}

/* Height animates through grid rows so the content below glides instead of jumping */
.settings-collapse {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
}

.settings-collapse--open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.settings-collapse__inner {
  min-height: 0;
  overflow: hidden;
}

.settings-toggle:focus-visible,
.key-btn:focus-visible,
.seg__btn:focus-visible,
.seed-random-btn:focus-visible,
.settings-slider:focus-visible {
  outline: 1.5px solid rgba(224, 196, 120, 0.8);
  outline-offset: 2px;
}

.key-btn:active:not(.key-btn--selected),
.seg__btn:active:not(:disabled):not(.seg__btn--active),
.seed-random-btn:active,
.settings-toggle:active {
  transform: scale(0.97);
}

.settings-panel {
  margin-top: 0.6rem;
  box-sizing: border-box;
  padding: 1.2rem 1.4rem;
  border: 1px solid rgba(100, 120, 170, 0.1);
  border-radius: 6px;
  background: rgba(26, 26, 34, 0.5);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.2rem 1.4rem;
}

.settings-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.settings-label {
  font-family: 'DM Sans', system-ui, sans-serif;
  font-size: 0.68rem;
  font-weight: 600;
  color: rgba(228, 224, 218, 0.4);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.key-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 1px;
  border: 1px solid rgba(100, 120, 170, 0.12);
  border-radius: 5px;
  overflow: hidden;
  background: rgba(100, 120, 170, 0.12);
}

.settings-group:has(.key-buttons) {
  grid-column: 1 / -1;
}

.key-btn {
  flex: 1 0 0;
  min-width: 0;
  height: 32px;
  border: none;
  border-radius: 0;
  background: rgba(26, 26, 34, 0.5);
  color: rgba(228, 224, 218, 0.55);
  font-family: 'DM Sans', system-ui, sans-serif;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  padding: 0;
}

.key-btn--black {
  background: rgba(10, 10, 14, 0.7);
  color: rgba(228, 224, 218, 0.4);
}

.key-btn:hover {
  background: rgba(100, 120, 170, 0.08);
  color: #E4E0DA;
}

.key-btn--selected {
  background: rgba(212, 166, 62, 0.1);
  color: #D4B86A;
}

.seg {
  display: flex;
  border-radius: 5px;
  overflow: hidden;
  border: 1px solid rgba(100, 120, 170, 0.12);
}

.seg__btn {
  flex: 1;
  padding: 0.48rem 0.55rem;
  border: none;
  background: rgba(26, 26, 34, 0.5);
  color: rgba(228, 224, 218, 0.4);
  font-family: 'DM Sans', system-ui, sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  text-align: center;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.seg:not(.seg--wrap) > .seg__btn + .seg__btn {
  border-left: 1px solid rgba(100, 120, 170, 0.06);
}

.seg__btn--active {
  background: rgba(212, 166, 62, 0.08);
  color: #D4B86A;
}

.seg__btn:disabled {
  color: rgba(228, 224, 218, 0.16);
  cursor: not-allowed;
}
.seg__btn:hover:not(.seg__btn--active):not(:disabled) {
  background: rgba(26, 26, 34, 0.7);
  color: rgba(228, 224, 218, 0.6);
}

.seg--wrap {
  flex-wrap: wrap;
  gap: 1px;
  background: rgba(100, 120, 170, 0.12);
}

.seg--wrap .seg__btn {
  flex: 1 1 0;
  min-width: 60px;
  border-radius: 0;
  padding: 0.42rem 0.5rem;
  font-size: 0.72rem;
}

.seg--wrap .seg__btn--active {
  background: rgba(212, 166, 62, 0.1);
}

.settings-group--full {
  grid-column: 1 / -1;
}

.settings-input {
  padding: 0.4rem 0.55rem;
  border: 1px solid rgba(100, 120, 170, 0.12);
  border-radius: 5px;
  background: rgba(26, 26, 34, 0.5);
  color: #E4E0DA;
  font-family: 'DM Sans', system-ui, sans-serif;
  font-size: 0.78rem;
  width: 100%;
  outline: none;
  transition: border-color 0.2s ease;
  box-sizing: border-box;
  -moz-appearance: textfield;
}

.settings-input::-webkit-inner-spin-button,
.settings-input::-webkit-outer-spin-button {
  opacity: 1;
}

.settings-input:hover,
.settings-input:focus {
  border-color: rgba(100, 120, 170, 0.3);
}

.settings-slider {
  width: 100%;
  height: 3px;
  appearance: none;
  -webkit-appearance: none;
  background: linear-gradient(
    to right,
    rgba(212, 166, 62, 0.55) var(--fill, 0%),
    rgba(100, 120, 170, 0.14) var(--fill, 0%)
  );
  border-radius: 2px;
  outline: none;
  margin-top: 4px;
  cursor: pointer;
}

.settings-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #C0A45C;
  border: 2px solid #08080E;
  cursor: pointer;
  transition: box-shadow 0.2s ease, transform 0.15s ease;
}

.settings-slider::-webkit-slider-thumb:hover {
  box-shadow: 0 0 8px rgba(212, 166, 62, 0.35);
}

.settings-slider:active::-webkit-slider-thumb {
  transform: scale(1.25);
  box-shadow: 0 0 12px rgba(212, 166, 62, 0.5);
}

.settings-slider::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #C0A45C;
  border: 2px solid #08080E;
  cursor: pointer;
}

.seed-row {
  display: flex;
  gap: 0.5rem;
}

.seed-input {
  flex: 1;
}

.seed-random-btn {
  padding: 0.4rem 0.7rem;
  border: 1px solid rgba(100, 120, 170, 0.18);
  border-radius: 5px;
  background: rgba(100, 120, 170, 0.06);
  color: #A0B0D0;
  font-family: 'DM Sans', system-ui, sans-serif;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.seed-random-btn:hover {
  background: rgba(100, 120, 170, 0.12);
  border-color: rgba(100, 120, 170, 0.3);
}

@media (prefers-reduced-motion: reduce) {
  .settings-collapse {
    transition: none;
  }
}

@media (max-width: 768px) {
  .settings-panel {
    grid-template-columns: 1fr;
    gap: 0.9rem;
    padding: 1rem;
  }

  .settings-group:has(.key-buttons),
  .settings-group--full {
    grid-column: 1;
  }

  .key-btn {
    height: 28px;
    font-size: 0.66rem;
    flex: 1 0 calc(16.666% - 1px);
  }

  .seg__btn {
    font-size: 0.7rem;
    padding: 0.4rem 0.4rem;
  }

  .seg--wrap .seg__btn {
    min-width: 48px;
    font-size: 0.68rem;
    padding: 0.38rem 0.4rem;
  }
}
</style>
