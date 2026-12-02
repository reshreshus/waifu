<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'
import { createHighlighter } from 'shiki'

const props = defineProps<{
  content: string
}>()

const html = ref('')

let highlighter: Awaited<ReturnType<typeof createHighlighter>> | null = null

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
  highlight(code, language) {
    if (!highlighter) return ''

    try {
      return highlighter.codeToHtml(code, {
        lang: highlighter.getLoadedLanguages().includes(language)
          ? language
          : 'text',
        theme: 'github-dark'
      })
    } catch {
      return ''
    }
  }
})

async function render() {
  if (!highlighter) {
    html.value = md.render(props.content)
    return
  }

  html.value = DOMPurify.sanitize(md.render(props.content))
}

onMounted(async () => {
  highlighter = await createHighlighter({
    themes: ['github-dark'],
    langs: [
      'javascript',
      'typescript',
      'vue',
      'rust',
      'python',
      'bash',
      'json',
      'html',
      'css',
      'scss',
      'sql',
      'toml',
      'yaml'
    ]
  })

  await render()
})

watch(() => props.content, render)
</script>

<template>
  <div class="message-content" v-html="html" />
</template>

<style lang="sass" scoped>
.message-content
  font-size: 14px
  line-height: 1.75
  color: #e5e7eb
  overflow-wrap: break-word

  :deep(h1)
    font-size: 1.875rem
    font-weight: 700
    margin: 1.5rem 0 1rem

  :deep(h2)
    font-size: 1.5rem
    font-weight: 700
    margin: 1.5rem 0 0.75rem

  :deep(h3)
    font-size: 1.25rem
    font-weight: 600
    margin: 1.25rem 0 0.5rem

  :deep(h4)
    font-size: 1.125rem
    font-weight: 600
    margin: 1rem 0 0.5rem

  :deep(p)
    margin: 0.75rem 0

  :deep(ul)
    list-style: disc
    padding-left: 1.5rem
    margin: 0.75rem 0

  :deep(ol)
    list-style: decimal
    padding-left: 1.5rem
    margin: 0.75rem 0

  :deep(li)
    margin: 0.25rem 0

  :deep(a)
    color: #a78bfa
    text-decoration: underline
    text-underline-offset: 2px

  :deep(blockquote)
    border-left: 2px solid #8b5cf6
    padding-left: 1rem
    margin: 1rem 0
    color: #9ca3af

  :deep(hr)
    border: 0
    border-top: 1px solid #ffffff20
    margin: 1.5rem 0

  :deep(pre)
    background: #17171f
    border-radius: 0.75rem
    padding: 1rem
    margin: 1rem 0
    overflow-x: auto

  :deep(:not(pre) > code)
    background: #ffffff15
    color: #c4b5fd
    border-radius: 4px
    padding: 2px 5px
    font-family: monospace
    font-size: 0.875em

  :deep(table)
    width: 100%
    border-collapse: collapse
    margin: 1rem 0
    font-size: 0.875rem

  :deep(th),
  :deep(td)
    border: 1px solid #ffffff20
    padding: 8px 12px
    text-align: left

  :deep(th)
    background: #ffffff10
    font-weight: 600

  :deep(img)
    max-width: 100%
    height: auto
    border-radius: 0.75rem
    margin: 1rem 0
</style>

<!-- <style lang="sass" scoped>
.message-content
  @apply text-sm leading-7 text-gray-200 break-words

  :deep(h1)
    @apply text-3xl font-bold mt-6 mb-4

  :deep(h2)
    @apply text-2xl font-bold mt-6 mb-3

  :deep(h3)
    @apply text-xl font-semibold mt-5 mb-2

  :deep(h4)
    @apply text-lg font-semibold mt-4 mb-2

  :deep(p)
    @apply my-3

  :deep(ul)
    @apply list-disc pl-6 my-3

  :deep(ol)
    @apply list-decimal pl-6 my-3

  :deep(li)
    @apply my-1

  :deep(a)
    @apply text-purple-400 underline underline-offset-2

  :deep(blockquote)
    @apply border-l-2 border-purple-500 pl-4 my-4 text-gray-400

  :deep(hr)
    @apply border-white/10 my-6

  :deep(pre)
    @apply bg-[#17171f] rounded-xl p-4 my-4 overflow-x-auto

  :deep(:not(pre) > code)
    @apply bg-white/10 text-purple-300 rounded px-1.5 py-0.5 font-mono text-xs

  :deep(table)
    @apply w-full border-collapse my-4 text-sm

  :deep(th)
    @apply bg-white/10 font-semibold text-left

  :deep(th),
  :deep(td)
    @apply border border-white/10 px-3 py-2

  :deep(img)
    @apply max-w-full rounded-xl my-4
</style> -->