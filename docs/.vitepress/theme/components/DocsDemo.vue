<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{
  scenario: string
  title: string
  description: string
  image: string
  height?: number
}>(), {
  height: 720,
})

const loaded = ref(false)
const demoBase = computed(() => import.meta.env.DEV ? 'http://localhost:5174/' : withBase('/demo/'))
const demoUrl = computed(() => `${demoBase.value}?scenario=${encodeURIComponent(props.scenario)}`)
const embedUrl = computed(() => `${demoUrl.value}&embed=1`)
const imageUrl = computed(() => withBase(props.image))
</script>

<template>
  <section class="docs-demo" :aria-label="`${title}可运行示例`">
    <div class="docs-demo__header">
      <div>
        <strong>{{ title }}</strong>
        <p>{{ description }}</p>
      </div>
      <div class="docs-demo__actions">
        <button class="docs-demo__load" type="button" @click="loaded = true">
          {{ loaded ? '已在页面中运行' : '在页面中运行' }}
        </button>
        <a :href="demoUrl" target="_blank" rel="noreferrer">打开完整演示</a>
      </div>
    </div>

    <iframe
      v-if="loaded"
      class="docs-demo__frame"
      :src="embedUrl"
      :style="{ height: `${height}px` }"
      :title="`${title}演示`"
      loading="lazy"
    />
    <img
      v-else
      class="docs-demo__image"
      :src="imageUrl"
      :alt="`${title}运行效果预览`"
      loading="lazy"
    >
  </section>
</template>
