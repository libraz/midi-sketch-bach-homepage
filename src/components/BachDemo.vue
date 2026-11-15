<script setup lang="ts">
import { useBachDemoController } from '@/composables/useBachDemoController'
import { useI18n } from '@/composables/useI18n'
import DemoHeader from './bach-demo/DemoHeader.vue'
import DemoSettings from './bach-demo/DemoSettings.vue'
import DemoStage from './bach-demo/DemoStage.vue'
import FormSelector from './bach-demo/FormSelector.vue'
import OrnamentalDivider from './bach-demo/OrnamentalDivider.vue'

const { t, locale } = useI18n()
const demo = useBachDemoController(t, locale)

function randomizeSeed() {
  demo.store.config.seed = 0
}
</script>

<template>
  <div class="bach-demo">
    <DemoHeader
      :title="t('demo.title')"
      :subtitle="t('demo.subtitle')"
      :notice="t('demo.notice')"
    />

    <DemoStage
      :eventData="demo.store.eventData.value"
      :currentTick="demo.player.currentTick.value"
      :isPlaying="demo.player.isPlaying.value"
      :isPaused="demo.player.isPaused.value"
      :duration="demo.player.duration.value"
      :isGenerated="demo.store.isGenerated.value"
      :isLoading="demo.isLoading.value"
      :isGenerating="demo.generation.isGenerating.value"
      :isDirty="demo.configDirty.value"
      :isRegenerating="demo.isRegenerating.value"
      :playLabel="demo.playLabel.value"
      :labels="{
        download: t('demo.download'),
        pause: t('demo.pause'),
        play: t('demo.play'),
        regenerate: t('demo.regenerate'),
        restart: t('demo.restart'),
        stop: t('demo.stop'),
      }"
      @seek="demo.handleSeek"
      @play="demo.handlePlay"
      @stop="demo.handleStop"
      @restart="demo.handleRestart"
      @regenerate="demo.handleRegenerate"
      @download="demo.handleDownload"
    />

    <div class="bach-demo__caption" aria-live="polite">
      <Transition name="caption-fade" mode="out-in">
        <div v-if="demo.pieceTitle.value" :key="demo.pieceMeta.value.join()" class="caption">
          <p class="caption__title">{{ demo.pieceTitle.value }}</p>
          <p class="caption__meta">
            <template v-for="(item, i) in demo.pieceMeta.value" :key="i">
              <span v-if="i > 0" class="caption__sep" aria-hidden="true"></span>
              <span>{{ item }}</span>
            </template>
          </p>
        </div>
      </Transition>
    </div>

    <OrnamentalDivider />

    <FormSelector
      v-model:activeCategory="demo.activeCategory.value"
      :selectedForm="demo.store.config.form"
      :t="t"
      @select="demo.selectForm"
    />

    <DemoSettings
      v-model:show="demo.showSettings.value"
      :config="demo.store.config"
      :characterOptions="demo.characterOptions.value"
      :instrumentOptions="demo.instrumentOptions.value"
      :t="t"
      @randomizeSeed="randomizeSeed"
    />
  </div>
</template>

<style scoped>
.bach-demo {
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.6rem;
  padding: 1.5rem 0;
}

/* Orchestrated page entrance — each block rises in sequence, like voices entering a fugue */
.bach-demo > * {
  animation: demo-rise 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.bach-demo > :nth-child(1) { animation-delay: 0s; }
.bach-demo > :nth-child(2) { animation-delay: 0.18s; }
.bach-demo > :nth-child(3) { animation-delay: 0.32s; }
.bach-demo > :nth-child(4) { animation-delay: 0.44s; }
.bach-demo > :nth-child(5) { animation-delay: 0.54s; }
.bach-demo > :nth-child(6) { animation-delay: 0.62s; }

@keyframes demo-rise {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Reserved before generation so the selector below never jumps when the caption appears */
.bach-demo__caption {
  width: 100%;
  min-height: 3.1rem;
  margin-top: -0.1rem;
  display: flex;
  justify-content: center;
}

.caption {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  padding: 0 1rem;
  text-align: center;
}

.caption__title {
  margin: 0;
  font-family: 'Cormorant Garamond', 'Noto Serif JP', Georgia, serif;
  font-size: 1.3rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  line-height: 1.2;
  color: #E4E0DA;
}

.caption__meta {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.64rem;
  letter-spacing: 0.06em;
  color: rgba(160, 176, 208, 0.6);
  font-variant-numeric: tabular-nums;
}

.caption__sep {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: rgba(212, 166, 62, 0.45);
}

.caption-fade-enter-active,
.caption-fade-leave-active {
  transition: opacity 0.35s ease, transform 0.35s ease;
}

.caption-fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.caption-fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .bach-demo {
    gap: 1.2rem;
    padding: 0.75rem 0;
  }
}
</style>
