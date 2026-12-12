<template>
  <view
    ref="rootRef"
    class="dd-sticky"
    :class="[{ 'dd-sticky--disabled': disabled }, customClass]"
    :style="[stickyStyle, customStyle]"
  >
    <slot></slot>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, onMounted, onUnmounted, ref } from 'vue'
// z-index 统一取 libs/config/zIndex.js：默认吸顶层级取 sticky 档（zIndex prop 保留可覆盖）
import zIndexConfig from '../../libs/config/zIndex.js'
import { rpxToPx } from '../../libs/function/index.js'

interface Props {
  offsetTop?: number // rpx
  zIndex?: number
  disabled?: boolean
  /** 根节点自定义类名 */
  customClass?: string
  /** 根节点自定义样式 */
  customStyle?: Record<string, string | number> | string
}

const props = withDefaults(defineProps<Props>(), {
  offsetTop: 0,
  zIndex: zIndexConfig.sticky,
  disabled: false,
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{ (e: 'change', val: { isFixed: boolean; scrollTop: number }): void }>()

const isFixed = ref(false)
// H5 侧观察自身根节点（避免全局选择器在多实例下取到第一个）
const rootRef = ref<HTMLElement | null>(null)

const stickyStyle = computed(() => {
  if (props.disabled) {
    return { position: 'static' as const, top: 'auto' }
  }
  return {
    position: 'sticky' as const,
    top: `${props.offsetTop}rpx`,
    zIndex: props.zIndex,
    width: '100%',
  }
})

let observer: any = null
const instance = getCurrentInstance()

onMounted(() => {
  if (props.disabled) return
  // #ifdef H5
  setupH5Observer()
  // #endif
  // #ifndef H5
  setupMPObserver()
  // #endif
})

// H5: 使用原生 IntersectionObserver API
function setupH5Observer() {
  // #ifdef H5
  // uni H5 模板 ref 拿到的是组件实例包装，真实 DOM 节点在 $el 上
  const el = (rootRef.value as any)?.$el ?? rootRef.value
  if (!(el instanceof Element)) return
  const px = rpxToPx(props.offsetTop)
  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]
      const fixed = entry.boundingClientRect.top <= px + 1
      if (fixed !== isFixed.value) {
        isFixed.value = fixed
        emit('change', { isFixed: fixed, scrollTop: window.scrollY })
      }
    },
    { rootMargin: `-${px}px 0px 0px 0px`, threshold: [0, 1] }
  )
  io.observe(el)
  observer = io
  // #endif
}

// MP/App: 使用 uni IntersectionObserver, 需传入组件实例
function setupMPObserver() {
  // #ifndef H5
  const px = rpxToPx(props.offsetTop)
  const obs = uni.createIntersectionObserver(instance, {
    thresholds: [0, 1],
  })
  obs.relativeToViewport({ top: -px, bottom: 0 })
  obs.observe('.dd-sticky', (res: any) => {
    const fixed = res.boundingClientRect.top <= px + 1
    if (fixed !== isFixed.value) {
      isFixed.value = fixed
      emit('change', { isFixed: fixed, scrollTop: 0 })
    }
  })
  observer = obs
  // #endif
}

onUnmounted(() => {
  if (observer) {
    // #ifdef H5
    observer.disconnect()
    // #endif
    // #ifndef H5
    observer.disconnect()
    // #endif
    observer = null
  }
})

defineExpose({ isFixed })
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-sticky {

  &--disabled {
    position: static;
    top: auto;
  }
}
</style>
