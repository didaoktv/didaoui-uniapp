<template>
  <dd-portal>
    <!-- 原生组件层级兜底：仅小程序端。cover-view 内只能放 cover-view/cover-image，遮罩无内容故安全。
         ponytail: 同层渲染已是现代基础库主流，cover-view 仅老基础库/抖音/部分 App 兜底，默认不开。 -->
    <!-- #ifdef MP -->
    <cover-view
      v-if="useCover"
      class="dd-overlay"
      :class="rootClass"
      :style="rootStyle"
      @click="onClick"
      @touchmove.stop.prevent="onTouchMove"
    >
      <slot></slot>
    </cover-view>
    <view
      v-else
      class="dd-overlay"
      :class="rootClass"
      :style="rootStyle"
      @click="onClick"
      @touchmove="onTouchMove"
      @touchmove.stop.prevent="onTouchMove"
    >
      <slot></slot>
    </view>
    <!-- #endif -->
    <!-- #ifndef MP -->
    <view
      class="dd-overlay"
      :class="rootClass"
      :style="rootStyle"
      @click="onClick"
      @touchmove="onTouchMove"
      @touchmove.stop.prevent="onTouchMove"
    >
      <slot></slot>
    </view>
    <!-- #endif -->
  </dd-portal>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import DdPortal from '../dd-portal/dd-portal.vue'
// z-index 统一取 libs/config/zIndex.js（overlay 遮罩档，不对外暴露）
import zIndexConfig from '../../libs/config/zIndex.js'

interface Props {
  modelValue?: boolean
  lockScroll?: boolean
  duration?: number
  closeOnClickOverlay?: boolean
  /** 原生组件层级兜底：开启且 nativeComponents 非空时，小程序端遮罩改用 cover-view 渲染（同层渲染失效时的最后手段） */
  nativeSafe?: boolean
  /** 当前页存在的原生组件类型，如 ['video','map']；配合 nativeSafe，非空才启用 cover-view */
  nativeComponents?: string[]
  /** 根节点自定义类名 */
  customClass?: string
  /** 根节点自定义样式 */
  customStyle?: Record<string, string | number> | string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  lockScroll: true,
  duration: 0.3,
  closeOnClickOverlay: true,
  nativeSafe: false,
  nativeComponents: () => [],
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'click'): void
}>()

// 是否启用 cover-view 兜底（仅小程序端；H5/App 无原生组件层级问题）
const useCover = computed(() => {
  // #ifdef MP
  return props.nativeSafe && props.nativeComponents.length > 0
  // #endif
  // #ifndef MP
  return false
  // #endif
})

const rootClass = computed(() => [{ 'dd-overlay--show': props.modelValue }, props.customClass])
const rootStyle = computed(() => [
  { zIndex: zIndexConfig.overlay, '--dd-overlay-duration': `${props.duration}s` },
  props.customStyle,
])

// 模块级引用计数器：堆叠 overlay 时正确解锁 (ponytail: 全局计数，多实例共享)
let ddOverlayLockCount = 0
// 确保多组件实例共享同一计数：挂在全局对象上
const g: any = typeof globalThis !== 'undefined' ? globalThis : ({} as any)
if (g.__DD_OVERLAY_LOCK_COUNT__ === undefined) {
  g.__DD_OVERLAY_LOCK_COUNT__ = 0
}

function lockScroll() {
  if (!props.lockScroll) return
  if (g.__DD_OVERLAY_LOCK_COUNT__ === 0) {
    // #ifdef H5
    document.body.style.overflow = 'hidden'
    // #endif
  }
  g.__DD_OVERLAY_LOCK_COUNT__++
}

function unlockScroll() {
  if (!props.lockScroll) return
  if (g.__DD_OVERLAY_LOCK_COUNT__ > 0) {
    g.__DD_OVERLAY_LOCK_COUNT__--
    if (g.__DD_OVERLAY_LOCK_COUNT__ === 0) {
      // #ifdef H5
      document.body.style.overflow = ''
      // #endif
    }
  }
}

watch(
  () => props.modelValue,
  (val) => {
    if (val) lockScroll()
    else unlockScroll()
  }
)

function onClick() {
  emit('click')
  if (props.closeOnClickOverlay) {
    emit('update:modelValue', false)
  }
}

function onTouchMove() {
  // MP: catch touchmove 阻止背景滚动穿透 (touchmove.stop.prevent 已在模板处理)
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-overlay {
  position: fixed;
  inset: 0;
  background: var(--dd-color-overlay-strong, #{$dd-color-overlay-strong});
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  // visibility 延迟过渡：opacity 先淡出，再隐藏 (ponytail: 离散属性需 transition-delay)
  transition: opacity var(--dd-overlay-duration, 0.3s) ease,
              visibility 0s linear var(--dd-overlay-duration, 0.3s);

  &--show {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transition: opacity var(--dd-overlay-duration, 0.3s) ease,
                visibility 0s linear 0s;
  }
}
</style>
