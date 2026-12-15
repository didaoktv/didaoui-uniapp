<template>
  <view class="dd-empty-state" :class="customClass" :style="customStyle">
    <slot name="image">
      <view v-if="status" class="dd-empty-state__status" :class="`dd-empty-state__status--${status}`">
        <dd-icon :name="statusIcon" class="dd-empty-state__status-glyph" />
      </view>
      <view v-else class="dd-empty-state__icon">
        <dd-icon :name="icon" class="dd-empty-state__emoji" />
      </view>
    </slot>

    <slot name="title">
      <text class="dd-empty-state__title">{{ titleText }}</text>
    </slot>

    <slot v-if="description || $slots.description" name="description">
      <text class="dd-empty-state__desc">{{ description }}</text>
    </slot>

    <slot v-if="showButton && buttonTextComputed" name="button">
      <view class="dd-empty-state__btn" hover-class="dd-empty-state__btn--press" @click="onAction">
        <text class="dd-empty-state__btn-text">{{ buttonTextComputed }}</text>
      </view>
    </slot>

    <slot name="bottom"></slot>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DdIcon from '../dd-icon/dd-icon.vue'

type EmptyType = 'no-data' | 'no-result' | 'error' | 'network'
type EmptyStatus = '' | 'success' | 'error' | 'warning' | 'info'

interface Props {
  type?: EmptyType
  /** 结果态（吸收自 dd-result）：设置后渲染语义色图标，替代默认图标 */
  status?: EmptyStatus
  icon?: string
  title?: string
  description?: string
  buttonText?: string
  showButton?: boolean
  customClass?: string
  customStyle?: Record<string, string> | string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'no-data',
  status: '',
  icon: 'music',
  title: '',
  description: '',
  buttonText: '',
  showButton: true,
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'action'): void
}>()

const titleMap: Record<EmptyType, string> = {
  'no-data': '暂无数据',
  'no-result': '未找到相关结果',
  error: '加载失败',
  network: '网络连接异常',
}

const buttonTextMap: Record<EmptyType, string> = {
  'no-data': '去添加',
  'no-result': '换个关键词',
  error: '重新加载',
  network: '检查网络',
}

const statusIconMap: Record<Exclude<EmptyStatus, ''>, string> = {
  success: 'checked',
  error: 'clear',
  warning: 'warning',
  info: 'info',
}

const statusIcon = computed(() =>
  props.status ? statusIconMap[props.status] : ''
)
const titleText = computed(
  () => props.title || (props.status ? '' : titleMap[props.type])
)
const buttonTextComputed = computed(
  () => props.buttonText || (props.status ? '' : buttonTextMap[props.type])
)

function onAction() {
  emit('action')
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $dd-space-8 $dd-space-4;
  text-align: center;

  /* 图标舞台：圆形托底把异形字形（实心圆 / 线性）拉回同一视觉重量 */
  &__icon {
    @include dd-flex-center;
    width: 160rpx;
    height: 160rpx; // size-exempt 图标托底尺寸（与 width 等宽圆形），非控件高度档位
    margin-bottom: $dd-space-4;
    border-radius: 50%;
    background: var(--dd-surface-container-high, #{$dd-surface-container-high});
    color: var(--dd-text-secondary, #{$dd-text-secondary});
    line-height: 1;
  }

  &__emoji {
    font-size: 80rpx;
    line-height: 1;
  }

  /* 结果态：同 dd-dialog 的语义 400 色实心字形（不套底圆） */
  &__status {
    @include dd-flex-center;
    margin-bottom: $dd-space-4;
    line-height: 1;

    &--success {
      color: var(--dd-success-400, #{$dd-success-400});
    }

    &--error {
      color: var(--dd-error-400, #{$dd-error-400});
    }

    &--warning {
      color: var(--dd-warning-400, #{$dd-warning-400});
    }

    &--info {
      color: var(--dd-info-400, #{$dd-info-400});
    }
  }

  &__status-glyph {
    font-size: 112rpx;
    line-height: 1;
  }

  &__title {
    font-size: $dd-font-size-h4;
    font-weight: $dd-font-weight-h4;
    color: var(--dd-text-primary, #{$dd-text-primary});
    line-height: $dd-line-height-h4;
  }

  &__desc {
    margin-top: $dd-space-1;
    font-size: $dd-font-size-body;
    color: var(--dd-text-secondary, #{$dd-text-secondary});
    line-height: $dd-line-height-body;
    max-width: 560rpx;
  }

  &__btn {
    margin-top: $dd-space-4;
    padding: 0 $dd-space-4;
    height: $dd-size-control-compact;
    border-radius: $dd-radius-full;
    background: var(--dd-primary, #{$dd-primary});
    @include dd-flex-center;
    @include dd-transition(opacity 0.15s);
  }

  &__btn--press {
    opacity: 0.8;
  }

  &__btn-text {
    font-size: $dd-font-size-body;
    font-weight: $dd-font-weight-lead;
    color: var(--dd-primary-contrast, #{$dd-primary-contrast});
    line-height: 1;
    white-space: nowrap;
  }
}
</style>
