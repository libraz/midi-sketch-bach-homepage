import { createContentLoader } from 'vitepress'

export interface DocPageMeta {
  title: string
  description: string
}

/** Route (no `.html`) -> frontmatter title/description, for every docs page in both locales. */
export type DocPageIndex = Record<string, DocPageMeta>

declare const data: DocPageIndex

export { data }

export default createContentLoader(['docs/**/*.md', 'ja/docs/**/*.md'], {
  transform(pages): DocPageIndex {
    const index: DocPageIndex = {}
    for (const page of pages) {
      index[page.url.replace(/\.html$/, '')] = {
        title: String(page.frontmatter.title ?? ''),
        description: String(page.frontmatter.description ?? ''),
      }
    }
    return index
  },
})
