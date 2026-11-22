<script setup lang="ts">
import type { DefaultTheme } from 'vitepress'
import { useData } from 'vitepress'
import { computed } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { data as pages } from '@/data/docPages.data'
import BaroqueFlourish from './bach-demo/BaroqueFlourish.vue'

/**
 * The home page's table of contents. Order, grouping and labels come from the
 * locale's docs sidebar; chapter blurbs come from each page's frontmatter, so
 * nothing here has to be kept in sync by hand.
 */

const { theme, localeIndex } = useData()
const { t } = useI18n()

const prefix = computed(() => (localeIndex.value === 'root' ? '' : `/${localeIndex.value}`))
const courseLink = computed(() => `${prefix.value}/docs/counterpoint`)
const rulesLink = computed(() => `${prefix.value}/docs/validator-rules`)

const groups = computed<DefaultTheme.SidebarItem[]>(() => {
  const sidebar = theme.value.sidebar as DefaultTheme.SidebarMulti | undefined
  const entry = sidebar?.[`${prefix.value}/docs/`]
  return Array.isArray(entry) ? entry : (entry?.items ?? [])
})

const courseGroup = computed(() =>
  groups.value.find(g => g.items?.some(item => item.link === courseLink.value)),
)

const otherGroups = computed(() => groups.value.filter(g => g !== courseGroup.value))

const ROMAN: [number, string][] = [
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
]

/** Chapter numeral as printed in the contents; the preliminary chapter 0 has none. */
function toRoman(n: number): string {
  let rest = n
  let out = ''
  for (const [value, glyph] of ROMAN) {
    while (rest >= value) {
      out += glyph
      rest -= value
    }
  }
  return out
}

const chapters = computed(() =>
  (courseGroup.value?.items ?? [])
    .filter(item => item.link && item.link !== courseLink.value && item.link !== rulesLink.value)
    .map(item => {
      const text = item.text ?? ''
      const match = text.match(/^(\d+)\.\s*(.*)$/)
      return {
        link: item.link as string,
        numeral: match ? toRoman(Number(match[1])) : '',
        title: match?.[2] ?? text,
        description: pages[item.link as string]?.description ?? '',
      }
    }),
)

const courseDescription = computed(() => pages[courseLink.value]?.description ?? '')
</script>

<template>
  <section id="contents" class="contents" aria-labelledby="contents-heading">
    <BaroqueFlourish variant="divider" class="contents__flourish" />

    <header class="contents__header">
      <p class="contents__eyebrow">{{ courseGroup?.text }}</p>
      <h2 id="contents-heading" class="contents__heading">{{ t('contents.heading') }}</h2>
      <p class="contents__lead">{{ courseDescription }}</p>
    </header>

    <ol class="chapters">
      <li v-for="chapter in chapters" :key="chapter.link" class="chapters__item">
        <a :href="chapter.link" class="chapter">
          <span class="chapter__number" aria-hidden="true">
            <template v-if="chapter.numeral">{{ chapter.numeral }}</template>
            <svg v-else class="chapter__lozenge" viewBox="0 0 8 10"><path d="M4 0L8 5L4 10L0 5Z" /></svg>
          </span>
          <span class="chapter__body">
            <span class="chapter__title">{{ chapter.title }}</span>
            <span class="chapter__desc">{{ chapter.description }}</span>
          </span>
        </a>
      </li>
    </ol>

    <div class="contents__actions">
      <a :href="courseLink" class="contents__start">
        {{ t('contents.start') }}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" />
        </svg>
      </a>
      <a :href="rulesLink" class="contents__secondary">{{ t('contents.rules') }}</a>
    </div>

    <nav class="library" :aria-label="t('contents.libraryLabel')">
      <div v-for="group in otherGroups" :key="group.text" class="library__group">
        <h3 class="library__heading">{{ group.text }}</h3>
        <ul class="library__list">
          <li v-for="item in group.items" :key="item.link">
            <a :href="item.link" class="library__link">{{ item.text }}</a>
          </li>
        </ul>
      </div>
    </nav>
  </section>
</template>

<style scoped>
.contents {
  --steel: rgba(160, 176, 208, 0.6);
  --ivory: #E4E0DA;
  --muted: rgba(228, 224, 218, 0.45);
  --hairline: rgba(100, 120, 170, 0.12);

  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 1.5rem 1.5rem 2.5rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  scroll-margin-top: 3rem;
}

.contents__flourish {
  margin-bottom: 2.6rem;
}

.contents__header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.7rem;
  text-align: center;
  margin-bottom: 2.4rem;
}

.contents__eyebrow {
  margin: 0;
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--steel);
}

.contents__heading {
  margin: 0;
  padding-bottom: 0.1em;
  font-family: 'Cormorant Garamond', 'Noto Serif JP', Georgia, serif;
  font-size: 2rem;
  font-weight: 300;
  letter-spacing: 0.05em;
  line-height: 1.2;
  color: var(--ivory);
}

.contents__lead {
  margin: 0;
  max-width: 34rem;
  font-size: 0.82rem;
  line-height: 1.7;
  color: var(--muted);
}

/* Two columns read top-to-bottom, like the contents page of a printed edition */
.chapters {
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: repeat(4, auto);
  grid-auto-flow: column;
  column-gap: 2.5rem;
}

.chapters__item {
  border-top: 1px solid var(--hairline);
}

.chapters__item:nth-child(4n) {
  border-bottom: 1px solid var(--hairline);
}

.chapter {
  display: grid;
  grid-template-columns: 3rem 1fr;
  align-items: baseline;
  height: 100%;
  box-sizing: border-box;
  padding: 1rem 0.6rem 1.05rem 0.2rem;
  text-decoration: none;
  transition: background 0.2s ease;
}

.chapter__number {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 1.3rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  line-height: 1;
  color: var(--steel);
  transition: color 0.2s ease;
}

.chapter__lozenge {
  display: inline-block;
  width: 0.42em;
  height: 0.52em;
  margin-left: 0.15em;
  fill: currentColor;
}

.chapter__body {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.chapter__title {
  font-size: 0.9rem;
  font-weight: 500;
  letter-spacing: 0.02em;
  line-height: 1.4;
  color: rgba(228, 224, 218, 0.82);
  transition: color 0.2s ease;
}

.chapter__desc {
  font-size: 0.72rem;
  line-height: 1.6;
  color: rgba(228, 224, 218, 0.4);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.chapter:hover {
  background: rgba(100, 120, 170, 0.06);
}

.chapter:hover .chapter__title {
  color: #F2EEE6;
}

.chapter:hover .chapter__number {
  color: rgba(190, 204, 230, 0.9);
}

.contents__actions {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.8rem 1.6rem;
  margin-top: 2.2rem;
}

.contents__start {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.65rem 1.4rem;
  border: 1px solid rgba(100, 120, 170, 0.28);
  border-radius: 6px;
  background: rgba(26, 26, 34, 0.5);
  color: rgba(228, 224, 218, 0.8);
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  white-space: nowrap;
  text-decoration: none;
  transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
}

.contents__start svg {
  transition: transform 0.2s ease;
}

.contents__start:hover {
  border-color: rgba(100, 120, 170, 0.45);
  background: rgba(100, 120, 170, 0.1);
  color: #F2EEE6;
}

.contents__start:hover svg {
  transform: translateX(2px);
}

.contents__secondary {
  padding-bottom: 1px;
  border-bottom: 1px solid rgba(100, 120, 170, 0.25);
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.03em;
  color: var(--steel);
  text-decoration: none;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.contents__secondary:hover {
  color: rgba(228, 224, 218, 0.8);
  border-color: rgba(160, 176, 208, 0.5);
}

/* The rest of the docs: a quieter colophon under the course */
.library {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
  margin-top: 3.6rem;
  padding-top: 2rem;
  border-top: 1px solid var(--hairline);
}

.library__heading {
  margin: 0 0 0.8rem;
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--steel);
}

.library__list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.library__link {
  display: inline-block;
  padding: 0.2rem 0;
  font-size: 0.8rem;
  color: var(--muted);
  text-decoration: none;
  transition: color 0.2s ease;
}

.library__link:hover {
  color: rgba(228, 224, 218, 0.85);
}

.chapter:focus-visible,
.contents__start:focus-visible,
.contents__secondary:focus-visible,
.library__link:focus-visible {
  outline: 1.5px solid rgba(224, 196, 120, 0.8);
  outline-offset: 2px;
}

@media (max-width: 768px) {
  .contents {
    padding: 1rem 1rem 2rem;
  }

  .contents__heading {
    font-size: 1.6rem;
  }

  .chapters {
    grid-template-columns: 1fr;
    grid-template-rows: none;
    grid-auto-flow: row;
  }

  .chapters__item:nth-child(4n) {
    border-bottom: none;
  }

  .chapters__item:last-child {
    border-bottom: 1px solid var(--hairline);
  }

  .library {
    grid-template-columns: 1fr 1fr;
    gap: 1.6rem 1.2rem;
    margin-top: 2.8rem;
  }
}
</style>
