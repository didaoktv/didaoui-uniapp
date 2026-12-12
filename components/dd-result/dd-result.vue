<template>
  <view class="dd-result" :class="[`dd-result--${status}`, customClass]" :style="customStyle">
    <view class="dd-result__icon" :class="`dd-result__icon--${status}`">
      <slot name="icon">
        <dd-icon :name="iconName" class="dd-result__glyph" />
      </slot>
    </view>

    <slot name="title">
      <text class="dd-result__title">{{ title }}</text>
    </slot>

    <slot v-if="description || $slots.description" name="description">
      <text class="dd-result__desc">{{ description }}</text>
    </slot>

    <view v-if="$slots.extra" class="dd-result__extra">
      <slot name="extra" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DdIcon from '../dd-icon/dd-icon.vue'

type ResultStatus = 'success' | 'error' | 'warning' | 'info'

interface Props {
  status?: ResultStatus
  title?: string
  description?: string
  customClass?: string
  customStyle?: Record<string, string>
}

const props = withDefaults(defineProps<Props>(), {
  status: 'info',
  title: '',
  description: '',
  customClass: '',
  customStyle: () => ({}),
})

const iconMap: Record<ResultStatus, string> = {
  success: 'checked',
  error: 'close',
  warning: 'question-o',
  info: 'info',
}

const iconName = computed(() => iconMap[props.status])
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $dd-space-8 $dd-space-6;
  text-align: center;

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 128rpx;
    height: 128rpx;
    border-radius: 50%;
    margin-bottom: $dd-space-4;
    font-size: 72rpx;
    line-height: 1;

    &--success {
      color: var(--dd-success, #{$dd-success});
      background: rgba($dd-success, 0.15);
    }
    &--error {
      color: var(--dd-error, #{$dd-error});
      background: rgba($dd-error, 0.15);
    }
    &--warning {
      color: var(--dd-warning, #{$dd-warning});
      background: rgba($dd-warning, 0.15);
    }
    &--info {
      color: var(--dd-info, #{$dd-info});
      background: rgba($dd-info, 0.15);
    }
  }

  &__title {
    font-size: $dd-font-size-h2;
    font-weight: $dd-font-weight-h2;
    color: var(--dd-text-primary, #{$dd-text-primary});
    line-height: $dd-line-height-h2;
  }

  &__desc {
    margin-top: $dd-space-2;
    font-size: $dd-font-size-body;
    color: var(--dd-text-tertiary, #{$dd-text-tertiary});
    line-height: $dd-line-height-caption;
    max-width: 560rpx;
  }

  &__extra {
    margin-top: $dd-space-5;
    width: 100%;
  }
}
</style>
