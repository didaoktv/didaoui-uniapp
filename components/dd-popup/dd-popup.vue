<template>
  <!-- 内容经 portal 提升到页面根节点：popup 可安全嵌套进另一弹层/transform 祖先，不被其劫持 fixed 定位（详见 dd-portal 组件） -->
  <dd-portal>
  <view :class="['dd-popup', customClass]" :style="[{ '--dd-popup-duration': `${props.duration}s` }, customStyle]">
    <!-- 原生组件层级兜底：仅小程序端遮罩换 cover-view（面板富内容仍依赖同层渲染，见文档） -->
    <!-- #ifdef MP -->
    <cover-view
      v-if="visible && overlay && useCover"
      class="dd-popup__overlay"
      :class="{ 'dd-popup__overlay--show': showClass }"
      :style="{ zIndex: overlayZIndex }"
      @click="onOverlayClick"
      @touchmove.stop.prevent="noop"
    ></cover-view>
    <!-- #endif -->
    <view
      v-if="visible && overlay && !useCover"
      class="dd-popup__overlay"
      :class="{ 'dd-popup__overlay--show': showClass }"
      :style="{ zIndex: overlayZIndex }"
      @click="onOverlayClick"
      @touchmove.stop.prevent="noop"
    ></view>
    <view
      v-if="visible"
      class="dd-popup__panel"
      :class="[
        `dd-popup__panel--${position}`,
        {
          'dd-popup__panel--show': showClass,
          'dd-popup__panel--round': round,
          'dd-popup__panel--sheet': isActionSheet
        }
      ]"
      :style="panelStyle"
    >
      <view v-if="closeable" class="dd-popup__close" :class="`dd-popup__close--${closeIconPosition}`" :style="{ zIndex: zIndexConfig.base + 1 }" @click="onCloseIcon">
        <dd-icon name="cross" />
      </view>
      <!-- 动作面板预设：传非空 items 即渲染 bottom 网格（handle + 居中标题 + 网格 + 取消），忽略默认插槽 -->
      <template v-if="isActionSheet">
        <view class="dd-popup__handle"></view>
        <view v-if="title" class="dd-popup__sheet-title"><text class="dd-popup__sheet-title-text">{{ title }}</text></view>
        <view class="dd-popup__grid">
          <view
            v-for="(item, i) in items"
            :key="i"
            class="dd-popup__item"
            :style="{ width: 100 / columns + '%' }"
            @click="onSelectItem(item, i)"
          >
            <view class="dd-popup__item-icon" :style="iconStyle(item)">
              <dd-icon v-if="item.icon" :name="item.icon" class="dd-popup__item-icon-text" :color="iconFg(item)" />
              <text v-else class="dd-popup__item-icon-text" :style="{ color: iconFg(item) }">{{ item.name.charAt(0) }}</text>
            </view>
            <text class="dd-popup__item-name" :style="item.color ? { color: item.color } : undefined">{{ item.name }}</text>
          </view>
        </view>
        <view v-if="showCancel" class="dd-popup__cancel" @click="close">
          <text class="dd-popup__cancel-text">{{ cancelText }}</text>
        </view>
      </template>
      <template v-else>
        <view v-if="title || $slots.title" class="dd-popup__title"><slot name="title">{{ title }}</slot></view>
        <slot></slot>
      </template>
      <view v-if="position === 'bottom' && safeAreaInsetBottom" class="dd-popup__safe-bottom"></view>
    </view>
  </view>
  </dd-portal>
</template>

<script setup lang="ts">
import { computed, ref, watch, onUnmounted, nextTick } from 'vue'
import DdIcon from '../dd-icon/dd-icon.vue'
import DdPortal from '../dd-portal/dd-portal.vue'
// z-index 统一取 libs/config/zIndex.js（遮罩 overlay 档、面板 popup 档，不对外暴露）
import zIndexConfig from '../../libs/config/zIndex.js'

interface ActionItem {
  name: string
  icon?: string
  color?: string
  /** 圆底上图标/首字的颜色；默认白。color 为浅色（金/黄等）时必须传深色，否则白字看不清 */
  iconColor?: string
}

interface Props {
  modelValue?: boolean
  title?: string
  /** 动作面板预设：传入非空 items 即渲染 bottom 网格（handle + 标题 + 网格 + 取消），忽略默认插槽 */
  items?: ActionItem[]
  /** 动作面板每行列数 */
  columns?: number
  /** 动作面板是否显示取消按钮 */
  showCancel?: boolean
  /** 动作面板取消按钮文案 */
  cancelText?: string
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center'
  round?: boolean
  overlay?: boolean
  closeable?: boolean
  closeIconPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  safeAreaInsetBottom?: boolean
  duration?: number
  width?: string
  height?: string
  closeOnClickOverlay?: boolean
  /** 原生组件层级兜底：开启且 nativeComponents 非空时，小程序端遮罩改用 cover-view（面板富内容仍依赖同层渲染） */
  nativeSafe?: boolean
  /** 当前页存在的原生组件类型，如 ['video','map'] */
  nativeComponents?: string[]
  /** 根节点自定义类名 */
  customClass?: string
  /** 根节点自定义样式 */
  customStyle?: Record<string, string | number> | string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  title: '',
  items: () => [],
  columns: 4,
  showCancel: true,
  cancelText: '取消',
  position: 'bottom',
  round: false,
  overlay: true,
  closeable: false,
  closeIconPosition: 'top-right',
  safeAreaInsetBottom: true,
  duration: 0.3,
  width: '',
  height: '',
  closeOnClickOverlay: true,
  nativeSafe: false,
  nativeComponents: () => [],
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'open'): void
  (e: 'close'): void
  (e: 'opened'): void
  (e: 'closed'): void
  (e: 'click-overlay'): void
  (e: 'click-close-icon'): void
  (e: 'select', item: ActionItem, index: number): void
}>()

const overlayZIndex = zIndexConfig.overlay
const panelZIndex = zIndexConfig.popup

// 动作面板预设开关：传非空 items 即启用 bottom 网格布局（不改默认 popup 行为）
const isActionSheet = computed(() => props.items.length > 0)

// 是否启用 cover-view 兜底（仅小程序端）
const useCover = computed(() => {
  // #ifdef MP
  return props.nativeSafe && props.nativeComponents.length > 0
  // #endif
  // #ifndef MP
  return false
  // #endif
})

const panelStyle = computed(() => {
  const s: Record<string, string> = {
    zIndex: String(panelZIndex),
  }
  if (props.width && (props.position === 'left' || props.position === 'right')) {
    s.width = props.width
  }
  if (props.height && (props.position === 'top' || props.position === 'bottom')) {
    s.height = props.height
  }
  return s
})

// 两阶段控制：visible 控制挂载，showClass 控制动画
const visible = ref(false)
const showClass = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

watch(
  () => props.modelValue,
  async (val) => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }

    if (val) {
      // Phase 1: 挂载到 DOM（初始态：translateX/Y 离屏 / scale(0.9)）
      visible.value = true
      emit('open')

      // Phase 2: 双 RAF 确保 paint 初始帧，再加 show class
      await nextTick()
      await new Promise<void>(r => requestAnimationFrame(() => r()))
      await new Promise<void>(r => requestAnimationFrame(() => r()))
      showClass.value = true
      timer = setTimeout(() => emit('opened'), props.duration * 1000)
    } else {
      if (!visible.value) return

      // 关闭：移除 show class 触发退出过渡，等动画结束再卸载
      showClass.value = false
      emit('close')
      timer = setTimeout(() => {
        visible.value = false
        emit('closed')
      }, props.duration * 1000)
    }
  },
  { immediate: true }
)

function noop() {}

function close() {
  emit('update:modelValue', false)
}

function onOverlayClick() {
  emit('click-overlay')
  if (props.closeOnClickOverlay) close()
}

function onCloseIcon() {
  emit('click-close-icon')
  close()
}

/**
 * 图标圆底配色：默认沿用品牌金渐变 + gold glow；item.color 指定时改用该色实心底
 * ponytail: ceiling — color 项放弃 gold glow（glow 变量按语义名静态拼装，无法从任意色值推导），
 * 视觉上仍是实心圆 + 图标/首字，足够辨识
 */
function iconStyle(item: ActionItem): Record<string, string> | undefined {
  return item.color ? { background: item.color } : undefined
}

/** 圆底上的图标/首字颜色：仅在自定义底色时接管（默认白），否则返回 undefined 保持原有继承行为 */
function iconFg(item: ActionItem): string | undefined {
  if (!item.color && !item.iconColor) return undefined
  return item.iconColor ?? '#ffffff'
}

/** 选择动作项：先抛 select 再关闭（与 dd-action-sheet 行为一致） */
function onSelectItem(item: ActionItem, index: number) {
  emit('select', item, index)
  close()
}

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-popup {
  &__overlay {
    position: fixed;
    inset: 0;
    @include dd-mask-glass;
    opacity: 0;
    transition: opacity var(--dd-popup-duration, 0.3s) ease;

    &--show {
      opacity: 1;
    }
  }

  &__panel {
    position: fixed;
    background: var(--dd-bg-popup, #{$dd-bg-popup});
    box-shadow: var(--dd-shadow-3, #{$dd-shadow-3});
    transition: transform var(--dd-popup-duration, 0.3s) ease,
                opacity var(--dd-popup-duration, 0.3s) ease;

    &--top {
      top: 0;
      left: 0;
      right: 0;
      transform: translateY(-100%);
      &.dd-popup__panel--round { border-radius: 0 0 $dd-radius-lg $dd-radius-lg; }
      &.dd-popup__panel--show { transform: translateY(0); }
    }

    &--bottom {
      bottom: 0;
      left: 0;
      right: 0;
      transform: translateY(100%);
      &.dd-popup__panel--round { border-radius: $dd-radius-lg $dd-radius-lg 0 0; }
      &.dd-popup__panel--show { transform: translateY(0); }
    }

    &--left {
      top: 0;
      bottom: 0;
      left: 0;
      transform: translateX(-100%);
      &.dd-popup__panel--round { border-radius: 0 $dd-radius-lg $dd-radius-lg 0; }
      &.dd-popup__panel--show { transform: translateX(0); }
    }

    &--right {
      top: 0;
      bottom: 0;
      right: 0;
      transform: translateX(100%);
      &.dd-popup__panel--round { border-radius: $dd-radius-lg 0 0 $dd-radius-lg; }
      &.dd-popup__panel--show { transform: translateX(0); }
    }

    &--center {
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) scale(0.9);
      opacity: 0;
      &.dd-popup__panel--round { border-radius: $dd-radius-lg; }
      &.dd-popup__panel--show {
        transform: translate(-50%, -50%) scale(1);
        opacity: 1;
      }
    }

    // 动作面板预设：毛玻璃底 + 顶部圆角 + 内边距（后置声明，覆盖默认实心 popup 面板）
    &--sheet {
      @include dd-glass;
      border-radius: $dd-radius-2xl $dd-radius-2xl 0 0;
      padding: $dd-space-3 $dd-space-4 $dd-space-4;
    }
  }

  &__title {
    @include dd-flex-between;
    padding: $dd-space-4 $dd-space-5;
    box-sizing: border-box;
    font-size: $dd-font-size-h4;
    font-weight: $dd-font-weight-h4;
    color: var(--dd-text-primary, #{$dd-text-primary});
    @include dd-hairline-bottom(var(--dd-border-default, #{$dd-border-default}));
  }

  &__close {
    position: absolute;
    width: 56rpx;
    height: 56rpx;
    color: var(--dd-text-tertiary, #{$dd-text-tertiary});
    font-size: 44rpx;
    @include dd-flex-center;

    &--top-left { top: $dd-space-2; left: $dd-space-2; }
    &--top-right { top: $dd-space-2; right: $dd-space-2; }
    &--bottom-left { bottom: $dd-space-2; left: $dd-space-2; }
    &--bottom-right { bottom: $dd-space-2; right: $dd-space-2; }
  }

  // —— 动作面板预设（原 dd-action-sheet）——
  &__handle {
    width: 72rpx;
    height: $dd-space-1;
    border-radius: $dd-radius-full;
    background: var(--dd-text-glow, #{$dd-text-glow});
    margin: $dd-space-1 auto $dd-space-2;
    opacity: 0.6;
  }

  &__sheet-title {
    text-align: center;
    margin-bottom: $dd-space-3;
  }

  &__sheet-title-text {
    font-size: $dd-font-size-h4;
    font-weight: $dd-font-weight-h4;
    color: var(--dd-text-primary, #{$dd-text-primary});
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
  }

  &__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: $dd-space-2 0;
    box-sizing: border-box;
  }

  &__item-icon {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    background: var(--dd-gradient-primary, #{$dd-gradient-primary});
    @include dd-flex-center;
    @include dd-glow(gold);
  }

  &__item-icon-text {
    font-size: 44rpx;
    font-weight: 600;
    color: $dd-color-white;
    line-height: 1;
  }

  &__item-name {
    margin-top: $dd-space-1;
    font-size: $dd-font-size-caption;
    color: var(--dd-text-secondary, #{$dd-text-secondary});
    max-width: 128rpx;
    @include dd-ellipsis(1);
  }

  &__cancel {
    margin-top: $dd-space-3;
    height: 96rpx;
    border-radius: $dd-radius-xl;
    background: var(--dd-surface-container-high, #{$dd-surface-container-high});
    @include dd-flex-center;
    @include dd-hairline-top(var(--dd-border-strong, #{$dd-border-strong}));
  }

  &__cancel-text {
    font-size: $dd-font-size-body;
    color: var(--dd-text-primary, #{$dd-text-primary});
    font-weight: $dd-font-weight-body;
  }

  &__safe-bottom {
    @include dd-safe-area-bottom;
  }
}
</style>
