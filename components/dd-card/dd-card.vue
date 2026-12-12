<template>
  <view
    class="dd-card"
    :class="[
      `dd-card--${variant}`,
      padClass,
      customClass,
      {
        'dd-card--border': border,
        'dd-card--active': active,
        'dd-card--hover': hover,
        'dd-card--full': full,
        'dd-card--disabled': disabled,
      },
    ]"
    :style="[rootStyle, customStyle]"
    :hover-class="hoverable && !disabled ? 'dd-card--hover-state' : ''"
    :hover-stay-time="120"
    @click="onClick"
  >
    <view
      v-if="$slots.header || $slots.extra"
      class="dd-card__header"
      :style="padStyle"
      @click.stop="onHeadClick"
    >
      <view class="dd-card__header-inner"><slot name="header"></slot></view>
      <view v-if="$slots.extra" class="dd-card__extra"><slot name="extra"></slot></view>
    </view>
    <view class="dd-card__body" :style="padStyle" @click.stop="onBodyClick"><slot></slot></view>
    <view v-if="$slots.footer" class="dd-card__footer" :style="padStyle" @click.stop="onFootClick"><slot name="footer"></slot></view>
  </view>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue'

interface Props {
  variant?: 'vertical' | 'horizontal' | 'compact'
  /**
   * 内边距（与 variant 正交，统一作用于 header/body/footer）：
   * 档位 none 贴边 / sm 12px / md 16px / lg 24px；也可直接给数字（按 px，如 `padding="24"` 或 `:padding="24"`）
   * 不传=沿用 variant 默认档
   */
  padding?: '' | 'none' | 'sm' | 'md' | 'lg' | number | `${number}`
  border?: boolean
  active?: boolean
  /** 激活态发光颜色，复用 dd-glow mixin 的色板 */
  activeGlow?: 'gold' | 'blue' | 'success' | 'warning' | 'error' | 'info' | 'vip'
  hover?: boolean
  hoverable?: boolean
  /** 通栏铺满：去除卡片默认外边距 */
  full?: boolean
  /** 禁用所有点击交互 */
  disabled?: boolean
  /** 列表卡片索引，事件回调时透传 */
  index?: number | string
  /** 根节点自定义类名 */
  customClass?: string
  /** 根节点自定义样式 */
  customStyle?: Record<string, string | number> | string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'vertical',
  padding: '',
  border: true,
  active: false,
  activeGlow: 'gold',
  hover: false,
  hoverable: false,
  full: false,
  disabled: false,
  customClass: '',
  customStyle: '',
})

/** 数字入参（或数字字符串）解析为 px；档位键/空值返回 null */
const customPadPx = computed<number | null>(() => {
  const v = props.padding
  if (typeof v === 'number') return v
  if (typeof v === 'string' && /^\d+(\.\d+)?$/.test(v)) return Number(v)
  return null
})

/** 档位键拼对应类名；数字入参走行内 style（见 padStyle）；空值不覆盖 variant 默认档 */
const padClass = computed(() => {
  const v = props.padding
  if (!v || customPadPx.value !== null) return ''
  return `dd-card--padding-${v}`
})

/** 自定义 px 用行内 style 直接落到三区（不依赖 CSS 变量，兼容各端） */
const padStyle = computed(() =>
  customPadPx.value === null ? '' : { padding: `${customPadPx.value}px` },
)

/** active glow 颜色映射到对应 CSS 变量名（theme 可覆盖） */
const GLOW_MAP: Record<string, string> = {
  gold: 'var(--dd-shadow-glow-gold-lg, 0 0 24px rgba(245, 166, 35, 0.4), 0 0 48px rgba(245, 166, 35, 0.2))',
  blue: 'var(--dd-shadow-glow-blue-lg, 0 0 24px rgba(45, 75, 160, 0.5), 0 0 48px rgba(45, 75, 160, 0.25))',
  success: 'var(--dd-shadow-glow-success-lg, 0 0 24px rgba(76, 175, 80, 0.5), 0 8px 24px rgba(0, 0, 0, 0.4))',
  warning: 'var(--dd-shadow-glow-warning-lg, 0 0 24px rgba(249, 168, 37, 0.5), 0 8px 24px rgba(0, 0, 0, 0.4))',
  error: 'var(--dd-shadow-glow-error-lg, 0 0 24px rgba(229, 57, 53, 0.5), 0 8px 24px rgba(0, 0, 0, 0.4))',
  info: 'var(--dd-shadow-glow-info-lg, 0 0 24px rgba(0, 188, 212, 0.5), 0 8px 24px rgba(0, 0, 0, 0.4))',
  vip: 'var(--dd-shadow-glow-vip-lg, 0 0 24px rgba(156, 39, 176, 0.5), 0 8px 24px rgba(0, 0, 0, 0.4))',
}

/** active 态 glow 色走行内 box-shadow（theme 的 CSS 变量可覆盖） */
const rootStyle = computed(() => {
  if (!props.active) return ''
  return { boxShadow: GLOW_MAP[props.activeGlow] ?? GLOW_MAP.gold }
})

// click 保持向后兼容：只传 Event（原有签名）
// head/body/foot-click 是新增事件，传 { index, event } 便于列表场景
const emit = defineEmits<{
  (e: 'click', val: Event): void
  (e: 'head-click', val: { index: number | string | undefined; event: Event }): void
  (e: 'body-click', val: { index: number | string | undefined; event: Event }): void
  (e: 'foot-click', val: { index: number | string | undefined; event: Event }): void
}>()

const slots = useSlots()
void slots

function regionPayload(e: Event) {
  return { index: props.index, event: e }
}

function onClick(e: Event) {
  if (props.disabled) return
  emit('click', e)
}

function onHeadClick(e: Event) {
  if (props.disabled) return
  emit('head-click', regionPayload(e))
}

function onBodyClick(e: Event) {
  if (props.disabled) return
  emit('body-click', regionPayload(e))
}

function onFootClick(e: Event) {
  if (props.disabled) return
  emit('foot-click', regionPayload(e))
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-card {
  box-sizing: border-box;
  background: var(--dd-bg-elevated, #{$dd-bg-elevated});
  border-radius: $dd-radius-lg;
  box-shadow: var(--dd-shadow-1, #{$dd-shadow-1});
  overflow: hidden;
  @include dd-transition(transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease);

  // 默认 padding：上下 12px / 左右 16px（space-3 × space-4），紧凑但不贴边
  &__header {
    @include dd-flex-between;
    padding: $dd-space-3 $dd-space-4;
    box-sizing: border-box;
    @include dd-hairline-bottom(var(--dd-border-default, #{$dd-border-default}));

    &-inner {
      flex: 1;
      min-width: 0;
    }
  }

  &__extra {
    flex-shrink: 0;
    margin-left: $dd-space-2;
  }

  &__body {
    padding: $dd-space-3 $dd-space-4;
    box-sizing: border-box;
  }

  &__footer {
    padding: $dd-space-3 $dd-space-4;
    box-sizing: border-box;
    @include dd-hairline-top(var(--dd-border-default, #{$dd-border-default}));
  }

  &--border {
    border: 1px solid var(--dd-border-default, #{$dd-border-default});
  }

  // hover: 永久视觉态（类名手动触发）
  &--hover {
    transform: translateY(-4rpx);
    box-shadow: var(--dd-shadow-2, #{$dd-shadow-2});
  }

  // hover-state: 按下反馈（hover-class 触发，disabled 时不生效）
  &--hover-state {
    transform: translateY(-2rpx);
    box-shadow: var(--dd-shadow-3, #{$dd-shadow-3});
  }

  // active glow 色走行内 style（rootStyle），这里只管 border
  &--active {
    border: 4rpx solid var(--dd-primary, #{$dd-primary});
  }

  // full: 通栏铺满，消除外边距
  &--full {
    margin: 0;
    border-radius: 0;
  }

  // disabled: 禁交互
  &--disabled {
    opacity: 0.55;
    @include dd-no-touch;
  }
}

// horizontal: 行内排布；收窄相邻区块内侧间距（space-2=8px 已是最小值，不动）
// 外缘从 space-4/space-2 同步收窄至 space-3
.dd-card--horizontal {
  display: flex;
  flex-direction: row;

  .dd-card__header,
  .dd-card__footer {
    &::after,
    &::before {
      display: none;
    }
  }

  .dd-card__header {
    flex-shrink: 0;
    padding: $dd-space-3 $dd-space-2 $dd-space-3 $dd-space-3;
  }

  .dd-card__body {
    flex: 1;
    min-width: 0;
    padding: $dd-space-3 $dd-space-2;
  }

  .dd-card__footer {
    flex-shrink: 0;
    padding: $dd-space-3 $dd-space-3 $dd-space-3 $dd-space-2;
  }
}

// compact: 更小圆角 + 更紧凑 padding（上下 8px / 左右 12px）
.dd-card--compact {
  border-radius: $dd-radius-md;

  .dd-card__body {
    padding: $dd-space-2 $dd-space-3;
  }

  .dd-card__header {
    padding: $dd-space-2 $dd-space-3;
  }

  .dd-card__footer {
    padding: $dd-space-2 $dd-space-3;
  }
}

// padding 档位：与 variant 正交，每档缩小一档（等差递进 16rpx）
@each $size, $pad in ('none': 0, 'sm': $dd-space-2, 'md': $dd-space-3, 'lg': $dd-space-4) {
  .dd-card--padding-#{$size} {
    .dd-card__header,
    .dd-card__body,
    .dd-card__footer {
      padding: $pad;
    }
  }
}
</style>
