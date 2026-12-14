<template>
  <view
    v-if="placeholder && fixed"
    class="dd-tabbar__placeholder"
    :class="{
      'dd-tabbar__placeholder--safe': safeAreaInsetBottom,
      'dd-tabbar__placeholder--floating': floating,
    }"
  ></view>
  <view
    class="dd-tabbar"
    :class="[
      {
        'dd-tabbar--fixed': fixed,
        'dd-tabbar--border': border && !round,
        'dd-tabbar--safe': safeAreaInsetBottom,
        'dd-tabbar--round': round,
        'dd-tabbar--floating': floating,
      },
      customClass,
    ]"
    :style="[{ zIndex: zIndexConfig.sticky }, customStyle]"
  >
    <slot></slot>
  </view>
</template>

<script setup lang="ts">
import { computed, provide, ref } from 'vue'
// z-index 统一取 libs/config/zIndex.js（fixed 时吸底层级取 sticky 档；非 fixed 时为 static，z-index 天然失效）
import zIndexConfig from '../../libs/config/zIndex.js'

interface Props {
  modelValue?: string | number
  fixed?: boolean
  border?: boolean
  placeholder?: boolean
  safeAreaInsetBottom?: boolean
  activeColor?: string
  inactiveColor?: string
  /** 胶囊外壳：大圆角 + 溢出裁剪（配 floating 使用），自动去掉顶部细线 */
  round?: boolean
  /** 悬浮：不贴边（左右/底部留白）+ 投影，底部需自行避让安全区 */
  floating?: boolean
  /** 选中项背景胶囊色（下发给 item 作为整项底色，如浅灰托底）；空则不显示 */
  activeBg?: string
  /** 顶部渐变指示条（激活项上方小条 + 图标辉光，源自 dd-navigation） */
  indicator?: boolean
  /** 根节点自定义类名 */
  customClass?: string
  /** 根节点自定义样式 */
  customStyle?: Record<string, string | number> | string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  fixed: true,
  border: true,
  placeholder: true,
  safeAreaInsetBottom: true,
  activeColor: '#F5A623',
  inactiveColor: '#9E9E9E',
  round: false,
  floating: false,
  activeBg: '',
  indicator: false,
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: string | number): void
  (e: 'change', val: string | number): void
}>()

const counter = ref(0)

function register(): number {
  const idx = counter.value
  counter.value += 1
  return idx
}

function onItemClick(val: string | number) {
  if (val === props.modelValue) return
  emit('update:modelValue', val)
  emit('change', val)
}

const active = computed(() => props.modelValue)

provide('ddTabbar', {
  active,
  activeColor: computed(() => props.activeColor),
  inactiveColor: computed(() => props.inactiveColor),
  activeBg: computed(() => props.activeBg),
  indicator: computed(() => props.indicator),
  register,
  onItemClick,
})
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-tabbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  height: 100rpx;
  background: var(--dd-surface, #{$dd-surface});
  box-sizing: border-box;

  &--border {
    @include dd-hairline-top(var(--dd-border-default, #{$dd-border-default}));
  }

  &--safe {
    box-sizing: content-box;
    @include dd-safe-area-bottom;
  }

  &--fixed {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
  }

  &--round {
    border-radius: $dd-radius-full;
    overflow: hidden;
  }

  // 悬浮胶囊：不贴边 + 投影，底部偏移含安全区（需配 round 才有圆角）
  &--floating {
    left: $dd-space-3;
    right: $dd-space-3;
    width: auto;
    bottom: calc(#{$dd-space-3} + constant(safe-area-inset-bottom));
    bottom: calc(#{$dd-space-3} + env(safe-area-inset-bottom));
    box-shadow: var(--dd-shadow-2, #{$dd-shadow-2});
  }
}

// 悬浮时安全区已计入 bottom 偏移，容器内不再补 padding
.dd-tabbar--floating.dd-tabbar--safe {
  padding-bottom: 0;
}

.dd-tabbar__placeholder {
  width: 100%;
  height: 100rpx;
  box-sizing: content-box;

  &--safe {
    @include dd-safe-area-bottom;
  }

  &--floating {
    margin-bottom: $dd-space-3;
  }
}
</style>
