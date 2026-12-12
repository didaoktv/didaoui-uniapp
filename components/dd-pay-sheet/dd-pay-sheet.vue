<template>
  <dd-popup
    :model-value="modelValue"
    position="bottom"
    round
    @update:model-value="onUpdateShow"
    @click-overlay="emit('cancel')"
  >
    <view class="dd-pay-sheet" :class="customClass" :style="customStyle">
      <view class="dd-pay-sheet__header">
        <slot name="header">
          <text class="dd-pay-sheet__title">{{ title }}</text>
        </slot>
      </view>

      <view v-if="hasAmount" class="dd-pay-sheet__amount">
        <text class="dd-pay-sheet__amount-label">支付金额</text>
        <dd-price class="dd-pay-sheet__price" :rate="amountYuan" size="lg" />
      </view>

      <view v-if="channels.length" class="dd-pay-sheet__channels">
        <view
          v-for="ch in channels"
          :key="ch.value"
          class="dd-pay-sheet__channel"
          :class="{ 'dd-pay-sheet__channel--checked': ch.value === activeValue }"
          @click="select(ch.value)"
        >
          <view class="dd-pay-sheet__channel-main">
            <dd-icon v-if="ch.icon" :name="ch.icon" class="dd-pay-sheet__channel-icon" />
            <text class="dd-pay-sheet__channel-label">{{ ch.label }}</text>
          </view>
          <view class="dd-pay-sheet__indicator" :class="{ 'dd-pay-sheet__indicator--checked': ch.value === activeValue }">
            <view class="dd-pay-sheet__dot"></view>
          </view>
        </view>
      </view>

      <dd-button
        class="dd-pay-sheet__confirm"
        type="primary"
        block
        round
        :loading="loading"
        :disabled="!canConfirm"
        @click="onConfirm"
      >{{ confirmText }}</dd-button>

      <slot name="footer"></slot>
    </view>
  </dd-popup>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { CSSProperties } from 'vue'
import DdPopup from '../dd-popup/dd-popup.vue'
import DdButton from '../dd-button/dd-button.vue'
import DdIcon from '../dd-icon/dd-icon.vue'
import DdPrice from '../dd-price/dd-price.vue'
import type { PayChannel } from './pay-sheet'

interface Props {
  /** 面板显隐（v-model） */
  modelValue?: boolean
  /** 应付金额（单位：分），不传则不渲染金额区 */
  amount?: number
  /** 支付渠道列表（不硬编码具体渠道，由使用方传入） */
  channels?: PayChannel[]
  /** 面板标题（header 插槽可整体替换） */
  title?: string
  /** 确认按钮加载态 */
  loading?: boolean
  /** 确认按钮文案 */
  confirmText?: string
  customStyle?: CSSProperties | string
  customClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  amount: undefined,
  channels: () => [],
  title: '选择支付方式',
  loading: false,
  confirmText: '立即支付',
  customStyle: undefined,
  customClass: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  /** 点击确认，回传所选渠道 value */
  (e: 'confirm', value: string | number): void
  /** 用户主动关闭（点遮罩） */
  (e: 'cancel'): void
}>()

const activeValue = ref<string | number | null>(null)

// 打开时校正选中项：当前选中的渠道不在（新）列表里则回退到第一个
watch(
  () => [props.modelValue, props.channels] as const,
  () => {
    if (!props.modelValue) return
    if (!props.channels.some((c) => c.value === activeValue.value)) {
      activeValue.value = props.channels.length ? props.channels[0].value : null
    }
  },
  { immediate: true, deep: true },
)

const hasAmount = computed(() => typeof props.amount === 'number')
const amountYuan = computed(() => (typeof props.amount === 'number' ? props.amount / 100 : undefined))
const canConfirm = computed(() => !props.loading && activeValue.value !== null)

function select(value: string | number) {
  activeValue.value = value
}

function onUpdateShow(val: boolean) {
  emit('update:modelValue', val)
}

function onConfirm() {
  if (!canConfirm.value || activeValue.value === null) return
  emit('confirm', activeValue.value)
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-pay-sheet {
  padding: 0 $dd-space-4 $dd-space-4;

  &__header {
    @include dd-flex-between;
    padding: $dd-space-4 0 $dd-space-3;
    @include dd-hairline-bottom(var(--dd-border-default, #{$dd-border-default}));
  }

  &__title {
    font-size: $dd-font-size-h4;
    font-weight: $dd-font-weight-h4;
    color: var(--dd-text-primary, #{$dd-text-primary});
  }

  &__amount {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: $dd-space-5 0 $dd-space-3;
  }

  &__amount-label {
    margin-bottom: $dd-space-1;
    font-size: $dd-font-size-caption;
    color: var(--dd-text-secondary, #{$dd-text-secondary});
  }

  &__price {
    color: var(--dd-text-primary, #{$dd-text-primary});
  }

  &__channels {
    margin: $dd-space-2 0 $dd-space-4;
  }

  &__channel {
    display: flex;
    align-items: center;
    padding: $dd-space-3;
    border-radius: $dd-radius-lg;
    border: 1px solid var(--dd-border-default, #{$dd-border-default});
    background: var(--dd-surface-container, #{$dd-surface-container});
    box-sizing: border-box;
    @include dd-transition(border-color 0.2s, background 0.2s);

    & + & {
      margin-top: $dd-space-2;
    }

    &--checked {
      border-color: var(--dd-primary, #{$dd-primary});
      background: var(--dd-surface-container-high, #{$dd-surface-container-high});
    }
  }

  &__channel-main {
    display: flex;
    align-items: center;
    flex: 1;
    gap: $dd-space-2;
  }

  &__channel-icon {
    font-size: 40rpx;
    color: var(--dd-primary, #{$dd-primary});
  }

  &__channel-label {
    font-size: $dd-font-size-body;
    color: var(--dd-text-primary, #{$dd-text-primary});
  }

  &__indicator {
    @include dd-flex-center;
    flex-shrink: 0;
    width: $dd-size-icon-md;
    height: $dd-size-icon-md;
    border-radius: $dd-radius-full;
    border: 3rpx solid var(--dd-border-default, #{$dd-border-default});
    box-sizing: border-box;
    @include dd-transition(border-color 0.2s);

    &--checked {
      border-color: var(--dd-primary, #{$dd-primary});
    }

    &--checked .dd-pay-sheet__dot {
      transform: scale(1);
      opacity: 1;
    }
  }

  &__dot {
    width: 20rpx;
    height: 20rpx;
    border-radius: 50%;
    background: var(--dd-gradient-primary, #{$dd-gradient-primary});
    transform: scale(0);
    opacity: 0;
    @include dd-transition(transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s);
  }

  &__confirm {
    margin-top: $dd-space-1;
  }
}
</style>
