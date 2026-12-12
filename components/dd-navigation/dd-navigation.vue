<template>
  <view
    class="dd-nav"
    :class="[
      {
        'dd-nav--fixed': fixed,
        'dd-nav--border': border,
      },
      customClass,
    ]"
    :style="[{ zIndex: zIndexConfig.sticky }, customStyle]"
  >
    <view
      v-for="(item, index) in items"
      :key="index"
      class="dd-nav__item"
      :class="{ 'dd-nav__item--active': index === modelValue }"
      @click="onSelect(index)"
    >
      <view
        v-if="index === modelValue"
        class="dd-nav__indicator"
      ></view>
      <slot name="icon" :item="item" :index="index" :active="index === modelValue">
        <dd-icon :name="item.icon" class="dd-nav__icon" />
      </slot>
      <text class="dd-nav__label">{{ item.label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import DdIcon from '../dd-icon/dd-icon.vue'
// z-index 统一取 libs/config/zIndex.js（fixed 时吸底层级取 sticky 档；非 fixed 时为 static，z-index 天然失效）
import zIndexConfig from '../../libs/config/zIndex.js'

interface NavItem {
  icon: string
  label: string
  [key: string]: any
}

interface Props {
  modelValue?: number
  items?: NavItem[]
  fixed?: boolean
  border?: boolean
  /** 根节点自定义类名 */
  customClass?: string
  /** 根节点自定义样式 */
  customStyle?: Record<string, string | number> | string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  items: () => [],
  fixed: true,
  border: true,
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: number): void
  (e: 'change', val: number): void
}>()

function onSelect(index: number) {
  if (index === props.modelValue) return
  emit('update:modelValue', index)
  emit('change', index)
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-nav {
  display: flex;
  flex-direction: row;
  justify-content: space-around;
  align-items: center;
  width: 100%;
  height: 112rpx;
  background: var(--dd-surface, #{$dd-surface});
  box-sizing: border-box;

  &--border {
    @include dd-hairline-top(var(--dd-border-subtle, #{$dd-border-subtle}));
  }

  &--fixed {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    @include dd-safe-area-bottom;
  }

  &__item {
    position: relative;
    flex: 1;
    height: 100%;
    @include dd-flex-center;
    flex-direction: column;
    gap: $dd-space-1;
    color: var(--dd-text-tertiary, #{$dd-text-tertiary});
    @include dd-transition(color 0.3s);

    &--active {
      color: var(--dd-primary-400, #{$dd-primary-400});
      .dd-nav__icon {
        text-shadow: 0 0 12px rgba($dd-primary-500, 0.5);
      }
      .dd-nav__label {
        font-weight: 500;
      }
    }
  }

  &__indicator {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: $dd-space-5;
    height: $dd-space-1;
    border-radius: 0 0 $dd-radius-sm $dd-radius-sm;
    background: var(--dd-gradient-primary-h, #{$dd-gradient-primary-h});
    box-shadow: var(--dd-shadow-glow-gold-sm, #{$dd-shadow-glow-gold-sm});
  }

  &__icon {
    font-size: $dd-font-size-h2;
    line-height: 1;
  }

  &__label {
    font-size: $dd-font-size-caption;
    line-height: $dd-line-height-caption;
    @include dd-ellipsis(1);
  }
}
</style>
