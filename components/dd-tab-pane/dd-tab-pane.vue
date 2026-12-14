<template>
  <view
    v-if="contentVisible"
    v-show="isActive"
    class="dd-tab__pane"
    :class="animClass"
  >
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed, inject, onMounted, onUnmounted, ref, watch } from 'vue'

interface Props {
  /** 懒渲染：true 首次激活才渲染；false 立即渲染；不传则跟随父级 lazyRender */
  lazy?: boolean
}

const props = defineProps<Props>()

// 父级 dd-swipeable-tab 注入的上下文；独立使用（不在父级内）时为 null，内容常显
const tabs = inject<any>('ddSwipeableTab', null)

const index = ref(-1)
const rendered = ref(false)
const animClass = ref('')
let timer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  if (tabs) index.value = tabs.register()
})
onUnmounted(() => {
  if (tabs) tabs.unregister()
  if (timer) clearTimeout(timer)
})

const isActive = computed(() => (tabs ? tabs.active.value === index.value : true))
const lazyOn = computed(() =>
  props.lazy === undefined ? (tabs ? tabs.lazyRender.value : false) : props.lazy,
)
const contentVisible = computed(() => !tabs || !lazyOn.value || rendered.value)

function playAnim() {
  const dir = tabs?.lastDir?.value || 'next'
  animClass.value = dir === 'prev' ? 'dd-tab__pane--in-left' : 'dd-tab__pane--in-right'
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    animClass.value = ''
  }, 320)
}

watch(
  () => isActive.value,
  (v) => {
    if (!v) return
    rendered.value = true
    if (tabs && tabs.animated.value) playAnim()
  },
  { immediate: true },
)
</script>

<style lang="scss" scoped>
.dd-tab__pane {
  width: 100%;
}

// ponytail: 换页动画为进入式滑动（非跟手连续拖动）。够用且跨端稳；要做 Vant 跟手
// 拖拽轨道再换 transform-track + 高度测量即可。
.dd-tab__pane--in-right {
  animation: dd-tab-in-right 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
}
.dd-tab__pane--in-left {
  animation: dd-tab-in-left 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
}

@keyframes dd-tab-in-right {
  from {
    transform: translateX(30%);
    opacity: 0.4;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
@keyframes dd-tab-in-left {
  from {
    transform: translateX(-30%);
    opacity: 0.4;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>
