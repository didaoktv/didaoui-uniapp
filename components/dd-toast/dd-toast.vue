<template>
  <dd-portal>
  <view class="dd-toast" :class="[`dd-toast--${toastState.position}`, { 'dd-toast--show': toastState.visible }]" :style="{ zIndex: zIndexConfig.toast }">
    <view class="dd-toast__capsule" :class="{ 'dd-toast__capsule--text': !showIcon }">
      <view v-if="showIcon" class="dd-toast__icon">
        <view v-if="toastState.type === 'loading'" class="dd-toast__spinner"></view>
        <dd-icon v-else :name="iconName" :color="iconColor" class="dd-toast__icon-text" />
      </view>
      <text v-if="toastState.message" class="dd-toast__msg">{{ toastState.message }}</text>
    </view>
  </view>
  </dd-portal>
</template>

<script lang="ts">
import { reactive } from 'vue'

export type ToastType = 'text' | 'success' | 'error' | 'warning' | 'loading'
export type ToastPosition = 'top' | 'center' | 'bottom'

export interface ToastOptions {
  message?: string
  type?: ToastType
  position?: ToastPosition
  duration?: number
  icon?: boolean
}

// 模块级单例状态 (createApp 在 MP 不支持，用响应式 state + 组件挂载到页面)
export const toastState = reactive({
  visible: false,
  message: '',
  type: 'text' as ToastType,
  position: 'center' as ToastPosition,
  duration: 2000,
  icon: true,
})

let timer: ReturnType<typeof setTimeout> | null = null

export function hideToast() {
  toastState.visible = false
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

export function showToast(options: string | ToastOptions) {
  const opts = typeof options === 'string' ? { message: options } : options
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  toastState.visible = true
  toastState.message = opts.message || ''
  toastState.type = opts.type || 'text'
  toastState.position = opts.position || 'center'
  toastState.duration = opts.duration ?? 2000
  toastState.icon = opts.icon ?? true
  // loading 类型不自动关闭，需手动 hideToast()
  if (toastState.type !== 'loading') {
    timer = setTimeout(hideToast, toastState.duration)
  }
}

export function showLoading(message = '加载中') {
  showToast({ message, type: 'loading', position: 'center' })
}

export function showSuccess(message: string) {
  showToast({ message, type: 'success' })
}

export function showError(message: string) {
  showToast({ message, type: 'error' })
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import DdPortal from '../dd-portal/dd-portal.vue'
import DdIcon from '../dd-icon/dd-icon.vue'
// z-index 统一取 libs/config/zIndex.js（toast 必须压过 dialog/popup/keyboard 等一切弹出层）
import zIndexConfig from '../../libs/config/zIndex.js'

// text 类型强制隐藏图标
const showIcon = computed(() => toastState.icon && toastState.type !== 'text')

const iconName = computed(() => {
  const map: Record<string, string> = {
    success: 'success',
    error: 'fail',
    warning: 'warning',
  }
  return map[toastState.type] || ''
})

// dd-icon 默认把 color: inherit 写成行内样式，必须通过 color 属性传语义色，否则 class 里的颜色会被覆盖
const iconColor = computed(() => {
  const map: Record<string, string> = {
    success: 'var(--dd-success-400)',
    error: 'var(--dd-error-400)',
    warning: 'var(--dd-warning-400)',
  }
  return map[toastState.type] || 'inherit'
})
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-toast {
  position: fixed;
  left: 50%;
  transform: translateX(-50%) scale(0.9);
  opacity: 0;
  visibility: hidden;
  /* z-index 由模板注入（libs/config/zIndex.js） */
  @include dd-no-touch; // pointer-events none
  @include dd-transition(opacity 0.25s ease, transform 0.25s ease, visibility 0.25s);

  &--top {
    top: 20%;
  }

  &--center {
    top: 50%;
    transform: translate(-50%, -50%) scale(0.9);
  }

  &--bottom {
    bottom: 20%;
  }

  &--show {
    opacity: 1;
    visibility: visible;

    &.dd-toast--top {
      transform: translateX(-50%) scale(1);
    }

    &.dd-toast--center {
      transform: translate(-50%, -50%) scale(1);
    }

    &.dd-toast--bottom {
      transform: translateX(-50%) scale(1);
    }
  }

  &__capsule {
    max-width: 70vw;
    min-width: 220rpx;
    box-sizing: border-box;
    padding: $dd-space-4;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: $dd-space-2;
    // 跟随明暗主题的毛玻璃：浅色主题为白色玻璃 + 深色文字，深色主题为深色玻璃 + 浅色文字
    // 浅色下白玻璃叠白底没有可模糊的内容，必须靠「粗一档描边 + 阴影」画出边界，
    // 所以背景用 strong 档（0.85）、描边用 border-strong（浅色 12% 黑 / 深色 12% 白）
    background: var(--dd-glass-bg-strong, #{$dd-glass-bg-strong});
    border: 1px solid var(--dd-border-strong, #{$dd-border-strong});
    /* #ifdef H5 */
    backdrop-filter: blur($dd-glass-blur) saturate(160%);
    -webkit-backdrop-filter: blur($dd-glass-blur) saturate(160%);
    /* #endif */
    border-radius: $dd-radius-xl;
    box-shadow: var(--dd-shadow-3, #{$dd-shadow-3});

    &--text {
      min-width: 0;
      flex-direction: row;
      padding: $dd-space-3 $dd-space-4;
      border-radius: $dd-radius-full;
    }
  }

  &__icon {
    @include dd-flex-center;
  }

  &__icon-text {
    font-size: $dd-size-icon-lg;
    line-height: 1;
  }

  &__spinner {
    width: $dd-size-icon-lg;
    height: $dd-size-icon-lg;
    border: 4rpx solid var(--dd-border-default, #{$dd-border-default});
    border-top-color: var(--dd-primary-400, #{$dd-primary-400});
    border-radius: 50%;
    animation: dd-toast-spin 0.8s linear infinite;
  }

  &__msg {
    color: var(--dd-text-primary, #{$dd-text-primary});
    font-size: $dd-font-size-body;
    line-height: $dd-line-height-body;
    text-align: center;
  }
}

@keyframes dd-toast-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
