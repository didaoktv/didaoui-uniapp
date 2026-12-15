<template>
  <view
    class="dd-cell"
    :class="[
      `dd-cell--${size}`,
      {
        'dd-cell--center': center,
        'dd-cell--required': requiredState,
        'dd-cell--borderless': !border,
        'dd-cell--clickable': clickableState,
      },
      customClass,
    ]"
    :style="customStyle"
    :hover-class="clickableState ? 'dd-cell--active' : ''"
    :hover-stay-time="100"
    @click="handleClick"
  >
    <view v-if="$slots.icon || icon" class="dd-cell__icon">
      <slot name="icon">
        <dd-icon v-if="icon" :name="icon" class="dd-cell__icon-text" />
      </slot>
    </view>
    <view class="dd-cell__content">
      <view v-if="requiredState" class="dd-cell__required"><text>*</text></view>
      <view v-if="title || $slots.title" class="dd-cell__title" :style="titleStyle">
        <slot name="title">{{ title }}</slot>
      </view>
      <!-- 次级描述行：label 与 subtitle 为同一行的等价别名（label 插槽 > subtitle 插槽 > 文本） -->
      <text v-if="label || subtitle || $slots.label || $slots.subtitle" class="dd-cell__label">
        <slot name="label"><slot name="subtitle">{{ label || subtitle }}</slot></slot>
      </text>
    </view>
    <view class="dd-cell__right">
      <slot name="value">
        <text v-if="value" class="dd-cell__value">{{ value }}</text>
      </slot>
      <slot name="right-icon"></slot>
      <view
        v-if="isLink || arrow"
        class="dd-cell__arrow"
        :class="`dd-cell__arrow--${arrowDirection}`"
      ><dd-icon name="arrow" /></view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DdIcon from '../dd-icon/dd-icon.vue'

interface Props {
  title?: string
  label?: string
  /** 次级描述行，与 label 等价（兼容原列表单元格的 subtitle 命名） */
  subtitle?: string
  value?: string
  icon?: string
  /** 尺寸档：xs 紧凑展示 / sm 紧凑 / md 默认 / lg 宽松，同时改变行高与字号 */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  isLink?: boolean
  /** 单独显示右侧箭头（不开启 isLink 跳转语义时也可显示，兼容原列表单元格） */
  arrow?: boolean
  arrowDirection?: 'left' | 'right' | 'up' | 'down'
  required?: boolean | 'auto'
  center?: boolean
  border?: boolean
  /** 开启点击反馈样式（click 事件总是抛出，不受此 prop 限制） */
  clickable?: boolean
  /** 点击后经 uni.* 跳转的页面路径 */
  url?: string
  linkType?: 'navigateTo' | 'redirectTo' | 'reLaunch' | 'switchTab'
  titleStyle?: string
  /** 根节点自定义类名 */
  customClass?: string
  /** 根节点自定义样式 */
  customStyle?: Record<string, string | number> | string
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  label: '',
  subtitle: '',
  value: '',
  icon: '',
  size: 'md',
  isLink: false,
  arrow: false,
  arrowDirection: 'right',
  required: false,
  center: false,
  border: true,
  clickable: false,
  url: '',
  linkType: 'navigateTo',
  titleStyle: '',
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{ (e: 'click', val: Event): void }>()

// cell 自身 required='auto' 等价 false（dd-field 复用时 auto 由其 rules 决定）
const requiredState = computed(() => props.required === true)
const clickableState = computed(
  () => props.clickable || props.isLink || props.arrow || !!props.url,
)

function navigate() {
  const opts = { url: props.url }
  switch (props.linkType) {
    case 'redirectTo':
      uni.redirectTo(opts)
      break
    case 'reLaunch':
      uni.reLaunch(opts)
      break
    case 'switchTab':
      uni.switchTab(opts)
      break
    default:
      uni.navigateTo(opts)
  }
}

function handleClick(e: Event) {
  if (props.url) navigate()
  emit('click', e)
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-cell {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  box-sizing: border-box;
  width: 100%;
  padding: 0 24rpx 0 $dd-space-4;
  background: var(--dd-bg-elevated, #{$dd-bg-elevated});
  font-size: $dd-font-size-body;
  // 恒定行高（24px），title/value/label/icon 全部基线对齐
  line-height: $dd-line-height-lead;
  color: var(--dd-text-primary, #{$dd-text-primary});
  @include dd-hairline-bottom(var(--dd-border-subtle, #{$dd-border-subtle}));

  // 尺寸档由竖直 padding（8/12/16px）+ 根字号（12/14/16px）派生，横向留白恒定；
  // 子元素字号统一用 em 跟随根字号，避免逐档重复声明
  padding-top: $dd-space-3;
  padding-bottom: $dd-space-3;

  // xs：最低档，竖直留白 4px，用于详情卡内的密集键值行；低于 44px 触控下限，仅限非交互展示
  &--xs {
    padding-top: $dd-space-1;
    padding-bottom: $dd-space-1;
    font-size: $dd-font-size-caption;
  }

  &--sm {
    padding-top: $dd-space-2;
    padding-bottom: $dd-space-2;
    font-size: $dd-font-size-caption;
  }

  &--lg {
    padding-top: $dd-space-4;
    padding-bottom: $dd-space-4;
    font-size: $dd-font-size-lead;
  }

  &--center {
    align-items: center;
  }

  &--borderless {
    &::after {
      display: none;
    }
  }

  &--active {
    background: var(--dd-surface-container-high, #{$dd-surface-container-high});
  }

  &__icon {
    flex-shrink: 0;
    margin-right: $dd-space-2;
    display: flex;
    align-items: center;
    // ponytail: stretch 拉伸到兄弟 content 高度使图标居中于首行；title+label 多行时会居中于整块而非首行，如需精确可改为固定行高盒
    align-self: stretch;
  }

  &__icon-text {
    font-size: 1.286em;
    line-height: 1;
    color: var(--dd-primary-400, #{$dd-primary-400});
  }

  &__required {
    position: absolute;
    right: 100%;
    top: 0;
    margin-right: 4rpx;
    color: var(--dd-error, #{$dd-error});
    font-size: 1em;
    line-height: inherit;
    text {
      line-height: 1;
    }
  }

  &__content {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  &__title {
    font-size: 1em;
    color: var(--dd-text-primary, #{$dd-text-primary});
    @include dd-ellipsis(1);
  }

  &__label {
    margin-top: 4rpx;
    font-size: 0.857em;
    color: var(--dd-text-tertiary, #{$dd-text-tertiary});
    @include dd-ellipsis(1);
  }

  &__right {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: $dd-space-1;
    margin-left: $dd-space-2;
  }

  &__value {
    font-size: 1em;
    color: var(--dd-text-tertiary, #{$dd-text-tertiary});
  }

  &__arrow {
    font-size: 1.143em;

    &--right {
      transform: rotate(0deg);
    }
    &--left {
      transform: rotate(180deg);
    }
    &--up {
      transform: rotate(-90deg);
    }
    &--down {
      transform: rotate(90deg);
    }
  }
}
</style>
