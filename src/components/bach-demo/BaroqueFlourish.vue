<script setup lang="ts">
import { HEADPIECE_HALF, HEADPIECE_TERMINALS } from './headpiecePath'

/**
 * Gilt ornaments in the manner of an engraved title page, drawn as filled
 * swelled strokes. `title` is a scrollwork headpiece with volutes and a
 * pendant drop; `divider` is a swelled rule with a lozenge. Both unfurl from
 * the centre on mount.
 */
withDefaults(defineProps<{ variant?: 'title' | 'divider' }>(), { variant: 'title' })
</script>

<template>
  <svg
    v-if="variant === 'title'"
    class="flourish flourish--title"
    viewBox="0 0 240 44"
    aria-hidden="true"
  >
    <g v-for="side in ['r', 'l']" :key="side" :transform="side === 'l' ? 'translate(240 0) scale(-1 1)' : undefined">
      <path :d="HEADPIECE_HALF" />
      <circle v-for="([cx, cy, r], i) in HEADPIECE_TERMINALS" :key="i" :cx="cx" :cy="cy" :r="r" />
    </g>
    <path d="M120 13C121.6 17 123 19.5 123 22.2C123 24.2 121.7 25.6 120 25.6C118.3 25.6 117 24.2 117 22.2C117 19.5 118.4 17 120 13Z" />
    <circle cx="120" cy="30.2" r="1.2" />
    <circle cx="120" cy="34.2" r="0.75" />
  </svg>

  <svg v-else class="flourish flourish--divider" viewBox="0 0 240 12" aria-hidden="true">
    <path d="M129 6C150 4.7 190 5.8 232 6C190 6.2 150 7.3 129 6Z" />
    <path d="M111 6C90 4.7 50 5.8 8 6C50 6.2 90 7.3 111 6Z" />
    <path d="M120 1.6L123.4 6L120 10.4L116.6 6Z" />
    <circle cx="126.6" cy="6" r="0.8" />
    <circle cx="113.4" cy="6" r="0.8" />
  </svg>
</template>

<style scoped>
.flourish {
  display: block;
  fill: currentColor;
  overflow: visible;
  animation: flourish-unfurl 1.5s cubic-bezier(0.3, 0, 0.15, 1) 0.2s both;
}

.flourish--title {
  width: 252px;
  height: 46px;
  color: rgba(212, 166, 62, 0.62);
}

.flourish--divider {
  width: 260px;
  height: 13px;
  color: rgba(212, 166, 62, 0.42);
}

@keyframes flourish-unfurl {
  from {
    clip-path: inset(-10% 50%);
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
  to {
    clip-path: inset(-10% 0);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .flourish--title {
    width: 208px;
    height: 38px;
  }

  .flourish--divider {
    width: 200px;
    height: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .flourish {
    animation: none;
  }
}
</style>
