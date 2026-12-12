<template>
  <view class="dd-navbar" :class="customClass" :style="customStyle">
    <!-- 占位：fixed 且开启 placeholder 时用等高块撑开文档流，避免内容被固定栏遮挡 -->
    <view
      v-if="fixed && placeholder"
      class="dd-navbar__placeholder"
      :style="{ height: totalHeightPx + 'px' }"
    ></view>

    <view
      class="dd-navbar__bar"
      :class="{
        'dd-navbar__bar--fixed': fixed,
        'dd-navbar__bar--border': border,
        'dd-navbar__bar--transparent': transparent,
        'dd-navbar__bar--frost': mode === 'frosted' && !transparent,
      }"
      :style="{ zIndex }"
    >
      <!-- 磨砂层：仅 frosted 模式，随滚动由透明渐显毛玻璃（位于内容之下） -->
      <view
        v-if="mode === 'frosted' && !transparent"
        class="dd-navbar__frost"
        :style="{ opacity: frostOpacity }"
      ></view>

      <!-- 状态栏占位 -->
      <view
        v-if="safeAreaInsetTop"
        class="dd-navbar__status"
        :style="{ height: statusBarPx + 'px' }"
      ></view>

      <!-- 内容行 -->
      <view class="dd-navbar__content" :style="{ height: contentHeightPx + 'px' }">
        <view class="dd-navbar__left" @click="onLeft">
          <slot name="left">
            <view
              v-if="showBack"
              class="dd-navbar__back"
              :class="{ 'dd-navbar__back--disabled': leftDisabled }"
            >
              <dd-icon name="arrow-left" class="dd-navbar__back-icon" />
              <text v-if="backText" class="dd-navbar__back-text">{{ backText }}</text>
            </view>
          </slot>
        </view>

        <view class="dd-navbar__center">
          <slot>
            <text class="dd-navbar__title" :style="{ opacity: centerTitleOpacity }">{{ title }}</text>
          </slot>
        </view>

        <!-- 右侧：内边距 = 原生胶囊预留宽度，避免自定义内容被胶囊遮挡 -->
        <view class="dd-navbar__right" :style="{ paddingRight: clearancePx + 'px' }" @click="onRight">
          <slot name="right"></slot>
          <slot name="capsule"></slot>
        </view>
      </view>

      <!-- 大标题块：仅 large-title 模式，随滚动压缩并淡出，同时居中标题淡入 -->
      <view
        v-if="mode === 'large-title'"
        class="dd-navbar__large"
        :style="{ height: largeHeightPx + 'px', opacity: largeOpacity }"
      >
        <slot name="large">
          <text class="dd-navbar__large-text" :style="{ fontSize: largeFontSizePx + 'px' }">{{ title }}</text>
        </slot>
      </view>

      <!-- 内容行下方扩展槽（搜索框 / 次要操作等） -->
      <view v-if="$slots.below" class="dd-navbar__below">
        <slot name="below"></slot>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getStatusBarHeight } from '../../libs/utils'
import { getCapsuleInfo } from '../../libs/host'
// z-index 统一取 libs/config/zIndex.js（自定义导航吸顶层级取 sticky 档）
import zIndexConfig from '../../libs/config/zIndex.js'
import DdIcon from '../dd-icon/dd-icon.vue'

interface Props {
  /** 标题（可被默认插槽覆盖） */
  title?: string
  /** 导航栏样式模式：ios 居中标题（默认）/ large-title 大标题滚动压缩 / frosted 磨砂（随滚动由透明渐显毛玻璃并压缩内容行） */
  mode?: 'ios' | 'large-title' | 'frosted'
  /** 页面滚动距离（px）：由页面 onPageScroll 传入，驱动 mode 折叠进度 */
  scrollTop?: number
  /** 折叠完成所需的滚动距离（px） */
  collapseDistance?: number
  /** 固定顶部 */
  fixed?: boolean
  /** 固定后输出等高占位块 */
  placeholder?: boolean
  /** 底部分割线 */
  border?: boolean
  /** 透明导航栏（沉浸式） */
  transparent?: boolean
  /** 是否自动加状态栏高度 */
  safeAreaInsetTop?: boolean
  /** 显示返回 */
  showBack?: boolean
  /** 返回文字 */
  backText?: string
  /** 禁用左侧 */
  leftDisabled?: boolean
  /** 禁用右侧 */
  rightDisabled?: boolean
  /** 层级（默认 sticky 档） */
  zIndex?: number
  /** 返回栈为空时重定向地址 */
  fallbackPath?: string
  customClass?: string
  customStyle?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  mode: 'ios',
  scrollTop: 0,
  collapseDistance: 60,
  fixed: true,
  placeholder: true,
  border: true,
  transparent: false,
  safeAreaInsetTop: true,
  showBack: true,
  backText: '',
  leftDisabled: false,
  rightDisabled: false,
  zIndex: zIndexConfig.sticky,
  fallbackPath: '',
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'click-left', ev: any): void
  (e: 'click-right', ev: any): void
}>()

const statusBarPx = computed(() => (props.safeAreaInsetTop ? getStatusBarHeight() : 0))

// 大标题字号区间（px）：max≈display token(64rpx=32px)，min≈h3 token(36rpx=18px)
const LARGE_FONT_MAX = uni.upx2px(64)
const LARGE_FONT_MIN = uni.upx2px(36)
// 大标题块最大高度（含内边距，px）
const LARGE_BLOCK_MAX = uni.upx2px(96)
// frosted 模式内容行最大压缩量（px）
const FROST_SHRINK = uni.upx2px(12)

// 折叠进度 0~1：由页面把 onPageScroll 的 scrollTop 传入驱动（纯算术，无需额外依赖）
const progress = computed(() => {
  const d = props.collapseDistance
  if (!(d > 0)) return 0
  return Math.min(1, Math.max(0, props.scrollTop / d))
})

const contentHeightPx = computed(() => {
  const base = getCapsuleInfo().navBarHeight
  // ponytail: frosted 压缩量 ≤ 6px，仅顶部一小段随滚动渐缩，避免大幅改变占位引发滚动抖动；如需更强压缩调 FROST_SHRINK
  if (props.mode === 'frosted' && !props.transparent) {
    return Math.max(0, base - FROST_SHRINK * progress.value)
  }
  return base
})

// 大标题块高度：随滚动压缩到 0（仅 large-title 模式）
const largeHeightPx = computed(() =>
  props.mode === 'large-title' ? LARGE_BLOCK_MAX * (1 - progress.value) : 0
)
// 大标题字号：max → min 线性插值
const largeFontSizePx = computed(() => LARGE_FONT_MAX - (LARGE_FONT_MAX - LARGE_FONT_MIN) * progress.value)
// 大标题透明度：滚到顶（progress=1）淡出
const largeOpacity = computed(() => 1 - progress.value)
// 居中标题透明度：large-title 模式下随滚动淡入，其余模式恒显
const centerTitleOpacity = computed(() => (props.mode === 'large-title' ? progress.value : 1))
// 磨砂层透明度：随滚动由透明渐显毛玻璃
const frostOpacity = computed(() => (props.mode === 'frosted' && !props.transparent ? progress.value : 0))

const totalHeightPx = computed(() => statusBarPx.value + contentHeightPx.value + largeHeightPx.value)
// 仅有原生胶囊（微信小程序）时才预留避让宽度；其余端胶囊插槽贴右显示
const clearancePx = computed(() => {
  const info = getCapsuleInfo()
  return info.hasNative ? info.reserveRight : 0
})

function onLeft(ev: any) {
  if (props.leftDisabled) return
  emit('click-left', ev)
  if (!props.showBack) return
  emit('back')
  uni.navigateBack({
    delta: 1,
    fail: () => {
      if (props.fallbackPath) uni.redirectTo({ url: props.fallbackPath })
    },
  })
}

function onRight(ev: any) {
  if (props.rightDisabled) return
  emit('click-right', ev)
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-navbar {
  position: relative;
  width: 100%;
}

.dd-navbar__placeholder {
  width: 100%;
}

.dd-navbar__bar {
  position: relative;
  width: 100%;
  @include dd-glass;

  &--fixed {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
  }

  &--border {
    border-bottom: 1px solid var(--dd-glass-border, #{$dd-glass-border});
  }

  &--transparent {
    background: transparent !important;
    border-bottom-color: transparent;
    /* #ifdef H5 */
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    /* #endif */
  }

  // frosted 模式：栏体本身透明，磨砂由 __frost 层随滚动渐显
  &--frost {
    background: transparent !important;
    /* #ifdef H5 */
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    /* #endif */
  }
}

// 磨砂层：绝对铺满栏体，毛玻璃 + 透明度由 frostOpacity 驱动
.dd-navbar__frost {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--dd-glass-bg, #{$dd-glass-bg});
  /* #ifdef H5 */
  backdrop-filter: blur($dd-glass-blur);
  -webkit-backdrop-filter: blur($dd-glass-blur);
  /* #endif */
  pointer-events: none;
}

// 大标题块：高度/字号/透明度均由滚动进度驱动（large-title 模式）
.dd-navbar__large {
  position: relative;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
  box-sizing: border-box;
  padding: 0 $dd-space-4 $dd-space-1;

  &-text {
    font-weight: 600;
    color: var(--dd-text-primary, #{$dd-text-primary});
    @include dd-ellipsis(1);
  }
}

.dd-navbar__status {
  width: 100%;
}

.dd-navbar__content {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
  padding: 0 12rpx;
}

.dd-navbar__left {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

// 绝对居中覆盖在左右两侧之上（DOM 后置即叠在上层）；
// 标题不接收点击，pointer-events:none 让左侧返回、右侧操作正常可点。
.dd-navbar__center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  max-width: 70%;
  text-align: center;
  pointer-events: none;
}

.dd-navbar__title {
  font-size: $dd-font-size-h4;
  font-weight: 600;
  color: var(--dd-text-primary, #{$dd-text-primary});
  @include dd-ellipsis(1);
}

.dd-navbar__right {
  margin-left: auto;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.dd-navbar__back {
  display: flex;
  align-items: center;
  gap: 6rpx;
  padding: $dd-space-1 12rpx;
  border-radius: $dd-radius-md;

  &--disabled {
    opacity: 0.4;
  }
}

// 返回箭头统一走 dd-icon（字体图标，不用字符 / CSS 拼图）
.dd-navbar__back-icon {
  font-size: $dd-font-size-h4;
  color: var(--dd-primary-400, #{$dd-primary-400});
}

.dd-navbar__back-text {
  font-size: $dd-font-size-body;
  font-weight: 500;
  color: var(--dd-primary-400, #{$dd-primary-400});
}

.dd-navbar__below {
  position: relative;
  width: 100%;
}
</style>
