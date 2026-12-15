<template>
  <!-- 内容经 portal 提升到页面根节点：规避 transform 祖先劫持 fixed 定位（详见 dd-portal 组件） -->
  <dd-portal>
    <view class="dd-dialog" :class="customClass" :style="customStyle">
      <view
        class="dd-dialog__mask"
        :class="{ 'dd-dialog__mask--show': modelValue }"
        :style="{ zIndex: maskZIndex }"
        @click="onOverlayClick"
      ></view>

      <!-- 居中卡片（默认） -->
      <view
        v-if="placement !== 'bottom'"
        class="dd-dialog__card"
        :class="[
          { 'dd-dialog__card--show': modelValue },
          `dd-dialog__card--${theme}`,
          { 'dd-dialog__card--alert': !!iconType },
        ]"
        :style="{ width: widthValue, maxWidth: '92vw', zIndex: cardZIndex }"
      >
        <view v-if="iconType" class="dd-dialog__icon" :class="`dd-dialog__icon--${iconType}`">
          <dd-icon :name="iconName" class="dd-dialog__icon-text" />
        </view>
        <view v-if="title || $slots.header || showClose" class="dd-dialog__header">
          <slot name="header">
            <text v-if="title" class="dd-dialog__title">{{ title }}</text>
          </slot>
          <view v-if="showClose" class="dd-dialog__close" hover-class="dd-dialog__close--press" @click="onClose">
            <dd-icon name="cross" />
          </view>
        </view>
        <view class="dd-dialog__body" :class="{ 'dd-dialog__body--isolated': !title && !$slots.header && !showClose && !iconType }">
          <!-- message 与 slot 共存（slot 在下）：prompt 型弹窗需同时展示说明文案与输入内容 -->
          <text v-if="message" class="dd-dialog__message">{{ message }}</text>
          <slot></slot>
        </view>
        <view v-if="$slots.footer" class="dd-dialog__slot-footer">
          <slot name="footer"></slot>
        </view>
        <view v-else-if="showConfirmButton || showCancelButton" class="dd-dialog__footer" :class="footerClass">
          <template v-if="usePill">
            <view v-if="showCancelButton" class="dd-dialog__pill dd-dialog__pill--cancel" hover-class="dd-dialog__pill--press" :style="cancelStyle" @click="onCancel">
              <text class="dd-dialog__pill-text">{{ cancelButtonText }}</text>
            </view>
            <view v-if="showConfirmButton" class="dd-dialog__pill dd-dialog__pill--confirm" hover-class="dd-dialog__pill--press" :style="confirmStyle" @click="onConfirm">
              <text class="dd-dialog__pill-text dd-dialog__pill-text--confirm">{{ confirmButtonText }}</text>
            </view>
          </template>
          <template v-else>
            <view v-if="showCancelButton" class="dd-dialog__btn dd-dialog__btn--cancel" hover-class="dd-dialog__btn--press" @click="onCancel">
              <text class="dd-dialog__btn-text" :style="cancelStyle">{{ cancelButtonText }}</text>
            </view>
            <view v-if="showConfirmButton" class="dd-dialog__btn dd-dialog__btn--confirm" hover-class="dd-dialog__btn--press" @click="onConfirm">
              <text class="dd-dialog__btn-text" :style="confirmStyle">{{ confirmButtonText }}</text>
            </view>
          </template>
        </view>
      </view>

      <!-- 底部面板（placement="bottom"，吸收 dd-modal bottom-sheet） -->
      <view
        v-else
        class="dd-dialog__sheet"
        :class="{ 'dd-dialog__sheet--show': modelValue }"
        :style="{ zIndex: cardZIndex }"
      >
        <view class="dd-dialog__handle"></view>
        <view v-if="title || $slots.header || showClose" class="dd-dialog__header dd-dialog__header--sheet">
          <slot name="header">
            <text v-if="title" class="dd-dialog__title">{{ title }}</text>
          </slot>
          <view v-if="showClose" class="dd-dialog__close" hover-class="dd-dialog__close--press" @click="onClose">
            <dd-icon name="cross" />
          </view>
        </view>
        <view class="dd-dialog__body dd-dialog__body--sheet" :class="{ 'dd-dialog__body--isolated': !title && !$slots.header && !showClose }">
          <text v-if="message" class="dd-dialog__message">{{ message }}</text>
          <slot></slot>
        </view>
        <view v-if="$slots.footer" class="dd-dialog__slot-footer">
          <slot name="footer"></slot>
        </view>
        <view v-else-if="showConfirmButton || showCancelButton" class="dd-dialog__footer" :class="footerClass">
          <template v-if="usePill">
            <view v-if="showCancelButton" class="dd-dialog__pill dd-dialog__pill--cancel" hover-class="dd-dialog__pill--press" :style="cancelStyle" @click="onCancel">
              <text class="dd-dialog__pill-text">{{ cancelButtonText }}</text>
            </view>
            <view v-if="showConfirmButton" class="dd-dialog__pill dd-dialog__pill--confirm" hover-class="dd-dialog__pill--press" :style="confirmStyle" @click="onConfirm">
              <text class="dd-dialog__pill-text dd-dialog__pill-text--confirm">{{ confirmButtonText }}</text>
            </view>
          </template>
          <template v-else>
            <view v-if="showCancelButton" class="dd-dialog__btn dd-dialog__btn--cancel" hover-class="dd-dialog__btn--press" @click="onCancel">
              <text class="dd-dialog__btn-text" :style="cancelStyle">{{ cancelButtonText }}</text>
            </view>
            <view v-if="showConfirmButton" class="dd-dialog__btn dd-dialog__btn--confirm" hover-class="dd-dialog__btn--press" @click="onConfirm">
              <text class="dd-dialog__btn-text" :style="confirmStyle">{{ confirmButtonText }}</text>
            </view>
          </template>
        </view>
        <view class="dd-dialog__safe-bottom"></view>
      </view>
    </view>
  </dd-portal>
</template>

<script lang="ts">
// 模块级单例：同时只允许一个 dialog 打开（吸收自 dd-modal）
let activeDialogClose: (() => void) | null = null
</script>

<script setup lang="ts">
import { computed, watch, onUnmounted } from 'vue'
import zIndexConfig from '../../libs/config/zIndex.js'
import DdPortal from '../dd-portal/dd-portal.vue'
import DdIcon from '../dd-icon/dd-icon.vue'

/* z-index 统一取 libs/config/zIndex.js（弹窗需压在 popup 面板之上、toast 之下） */
const maskZIndex = zIndexConfig.dialogMask
const cardZIndex = zIndexConfig.dialog

type IconType = '' | 'info' | 'success' | 'warning' | 'error' | 'confirm'

interface Props {
  modelValue?: boolean
  title?: string
  message?: string
  theme?: 'default' | 'round-button'
  /** 展示位置：center 居中卡片（默认）/ bottom 底部上滑面板（吸收自 dd-modal bottom-sheet） */
  placement?: 'center' | 'bottom'
  /** 语义图标：设置后卡片转为告警式（语义图标 + 胶囊按钮），吸收自 dd-alert */
  iconType?: IconType
  /** 是否显示右上角关闭按钮（默认 false，保持原 dd-dialog 视觉） */
  showClose?: boolean
  showConfirmButton?: boolean
  showCancelButton?: boolean
  confirmButtonText?: string
  cancelButtonText?: string
  confirmColor?: string
  cancelColor?: string
  width?: string | number
  closeOnClickOverlay?: boolean
  /** 异步关闭：确认/取消/遮罩只发事件不自动关窗，由调用方（如表单校验）自行控制 modelValue */
  asyncClose?: boolean
  /** 根节点自定义类名 */
  customClass?: string
  /** 根节点自定义样式 */
  customStyle?: Record<string, string | number> | string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  title: '',
  message: '',
  theme: 'default',
  placement: 'center',
  iconType: '',
  showClose: false,
  showConfirmButton: true,
  showCancelButton: false,
  confirmButtonText: '确认',
  cancelButtonText: '取消',
  confirmColor: '',
  cancelColor: '',
  width: '640rpx',
  closeOnClickOverlay: false,
  asyncClose: false,
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
  (e: 'close'): void
}>()

const widthValue = computed(() =>
  typeof props.width === 'number' ? `${props.width}rpx` : props.width
)

// iconType → dd-icon 字形
const iconName = computed(() => {
  const map: Record<Exclude<IconType, ''>, string> = {
    info: 'info',
    success: 'checked',
    warning: 'warning',
    error: 'clear',
    confirm: 'question',
  }
  return props.iconType ? map[props.iconType] : ''
})

// 胶囊按钮：round-button 主题或告警图标时启用
const usePill = computed(() => props.theme === 'round-button' || !!props.iconType)

// footer 布局：告警式横向胶囊 / round-button 纵向胶囊 / 默认分割线
const footerClass = computed(() => {
  if (props.iconType) return 'dd-dialog__footer--alert'
  if (props.theme === 'round-button') return 'dd-dialog__footer--round-button'
  return 'dd-dialog__footer--default'
})

const confirmStyle = computed(() => {
  if (usePill.value) {
    return props.confirmColor ? { background: props.confirmColor } : {}
  }
  return props.confirmColor ? { color: props.confirmColor } : {}
})

const cancelStyle = computed(() => {
  if (usePill.value) return {}
  return props.cancelColor ? { color: props.cancelColor } : {}
})

function close() {
  emit('update:modelValue', false)
  emit('close')
}

function onOverlayClick() {
  if (!props.closeOnClickOverlay) return
  emit('cancel')
  if (!props.asyncClose) close()
}

function onConfirm() {
  emit('confirm')
  if (!props.asyncClose) close()
}

function onCancel() {
  emit('cancel')
  if (!props.asyncClose) close()
}

function onClose() {
  close()
}

// 模块级单例：开启时关闭其它已打开的 dialog
let myClose: (() => void) | null = null
watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      if (activeDialogClose && activeDialogClose !== myClose) activeDialogClose()
      myClose = () => emit('update:modelValue', false)
      activeDialogClose = myClose
    } else {
      if (activeDialogClose === myClose) activeDialogClose = null
      myClose = null
    }
  }
)

onUnmounted(() => {
  if (activeDialogClose === myClose) activeDialogClose = null
})
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-dialog {
  &__mask {
    position: fixed;
    inset: 0;
    @include dd-mask-strong;
    opacity: 0;
    visibility: hidden;
    /* z-index 由 script 注入（libs/config/zIndex.js） */
    @include dd-transition(opacity 0.3s ease, visibility 0.3s);

    &--show {
      opacity: 1;
      visibility: visible;
    }
  }

  &__card {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(0.9);
    opacity: 0;
    visibility: hidden;
    background: var(--dd-bg-popup, #{$dd-bg-popup});
    border: 1px solid var(--dd-border-default, #{$dd-border-default});
    border-radius: $dd-radius-lg;
    box-shadow: var(--dd-shadow-4, #{$dd-shadow-4});
    overflow: hidden;
    @include dd-transition(transform 0.3s ease, opacity 0.3s ease, visibility 0.3s);

    &--show {
      transform: translate(-50%, -50%) scale(1);
      opacity: 1;
      visibility: visible;
    }

    /* 告警式卡片（吸收自 dd-alert）：语义图标 + 居中排布 */
    &--alert {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: $dd-space-5 $dd-space-5 $dd-space-4;
      border-radius: $dd-radius-xl;

      .dd-dialog__header {
        padding: 0;
        width: 100%;
      }

      .dd-dialog__body {
        padding: $dd-space-2 0 0;
        width: 100%;
      }

      .dd-dialog__slot-footer {
        width: 100%;
      }
    }
  }

  /* 语义图标：直接用字形自带的实心圆（info / checked / warning / clear / question），
     按语义 400 色着色；不再叠 112rpx 渐变圆盘（圆套圆） */
  &__icon {
    @include dd-flex-center;
    margin-bottom: $dd-space-3;
    flex-shrink: 0;

    /* dd-icon 默认内联 color: inherit，字形颜色要在父级这里设 */
    &--info {
      color: var(--dd-info-400, #{$dd-info-400});
    }

    &--success {
      color: var(--dd-success-400, #{$dd-success-400});
    }

    &--warning {
      color: var(--dd-warning-400, #{$dd-warning-400});
    }

    &--error {
      color: var(--dd-error-400, #{$dd-error-400});
    }

    &--confirm {
      color: var(--dd-primary-400, #{$dd-primary-400});
    }
  }

  &__icon-text {
    font-size: 112rpx;
    line-height: 1;
  }

  &__header {
    position: relative;
    padding: $dd-space-5 $dd-space-5 $dd-space-2;
    text-align: center;

    &--sheet {
      padding: $dd-space-3 $dd-space-5;
      flex-shrink: 0;
    }
  }

  &__title {
    font-size: $dd-font-size-h4;
    font-weight: $dd-font-weight-h4;
    color: var(--dd-text-primary, #{$dd-text-primary});
    line-height: $dd-line-height-h4;
  }

  &__close {
    position: absolute;
    top: 50%;
    right: $dd-space-4;
    transform: translateY(-50%);
    width: 88rpx;
    height: 88rpx;
    border-radius: $dd-radius-full;
    @include dd-flex-center;
    color: var(--dd-text-tertiary, #{$dd-text-tertiary});
    font-size: 36rpx;

    &--press {
      background: var(--dd-interactive-hover, #{$dd-interactive-hover});
    }
  }

  &__body {
    padding: $dd-space-2 $dd-space-5 $dd-space-5;
    text-align: center;

    &--isolated {
      padding-top: $dd-space-5;
    }

    &--sheet {
      flex: 1;
      overflow-y: auto;
      padding: $dd-space-2 $dd-space-5;
      text-align: left;
    }
  }

  &__message {
    font-size: $dd-font-size-body;
    color: var(--dd-text-secondary, #{$dd-text-secondary});
    line-height: $dd-line-height-body;
  }

  &__slot-footer {
    padding: 0 $dd-space-5 $dd-space-5;
  }

  &__footer {
    &--default {
      display: flex;
      border-top: 1px solid var(--dd-border-subtle, #{$dd-border-subtle});
    }

    &--round-button {
      display: flex;
      flex-direction: column;
      gap: $dd-space-3;
      padding: 0 $dd-space-5 $dd-space-5;
    }

    &--alert {
      display: flex;
      gap: $dd-space-3;
      margin-top: $dd-space-5;
      /* 卡片 align-items:center，不设宽会被压成内容宽 → 胶囊塌陷 */
      width: 100%;

      .dd-dialog__pill {
        flex: 1;
        height: 88rpx;
      }
    }
  }

  &__btn {
    flex: 1;
    @include dd-flex-center;
    height: 96rpx;

    &--cancel {
      border-right: 1px solid var(--dd-border-subtle, #{$dd-border-subtle});
    }

    &--press {
      background: var(--dd-interactive-hover, #{$dd-interactive-hover});
    }

    /* 确认按钮文字默认主色；confirmColor 传入时走内联样式覆盖 */
    &--confirm .dd-dialog__btn-text {
      color: var(--dd-primary, #{$dd-primary});
    }
  }

  &__btn-text {
    font-size: $dd-font-size-body;
    font-weight: 500;
    color: var(--dd-text-secondary, #{$dd-text-secondary});
  }

  &__pill {
    height: 80rpx;
    padding: 0 $dd-space-4;
    border-radius: $dd-radius-full;
    @include dd-flex-center;
    @include dd-transition(background 0.2s ease);

    &--cancel {
      background: var(--dd-surface-container-high, #{$dd-surface-container-high});
      box-shadow: inset 0 0 0 1px var(--dd-border-strong, #{$dd-border-strong});
    }

    &--confirm {
      background: var(--dd-gradient-primary, #{$dd-gradient-primary});
    }

    &--press {
      opacity: 0.85;
    }
  }

  &__pill-text {
    font-size: $dd-font-size-body;
    font-weight: 600;
    color: var(--dd-text-secondary, #{$dd-text-secondary});

    &--confirm {
      color: var(--dd-primary-contrast, #{$dd-primary-contrast});
    }
  }

  /* 底部上滑面板（吸收自 dd-modal bottom-sheet） */
  &__sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    transform: translateY(100%);
    opacity: 0;
    visibility: hidden;
    max-height: 85vh;
    background: var(--dd-bg-popup, #{$dd-bg-popup});
    border: 1px solid var(--dd-border-default, #{$dd-border-default});
    border-radius: $dd-radius-xl $dd-radius-xl 0 0;
    box-shadow: var(--dd-shadow-4, #{$dd-shadow-4});
    display: flex;
    flex-direction: column;
    @include dd-transition(transform 0.3s ease-out, opacity 0.3s ease, visibility 0.3s);

    &--show {
      transform: translateY(0);
      opacity: 1;
      visibility: visible;
    }
  }

  &__handle {
    width: 72rpx;
    height: 8rpx;
    border-radius: $dd-radius-full;
    background: var(--dd-border-default, #{$dd-border-default});
    margin: 16rpx auto 8rpx;
    flex-shrink: 0;
  }

  &__safe-bottom {
    @include dd-safe-area-bottom;
    flex-shrink: 0;
  }
}
</style>
