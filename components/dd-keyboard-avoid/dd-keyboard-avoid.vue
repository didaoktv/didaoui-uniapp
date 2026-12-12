<template>
  <!-- 键盘避让容器：键盘弹起时给自身底部补 padding，让内部吸底元素上浮，而非整页乱跳。
       用了本容器，内部 input 建议 adjust-position=false，避免双倍顶起。 -->
  <view class="dd-keyboard-avoid" :class="customClass" :style="[rootStyle, customStyle]">
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { rpxToPx } from '../../libs/function/index.js'
import { getKeyboardPadding } from '../../libs/host'

interface Props {
  /** 是否处于输入态（v-model；也可由内部监听键盘自动同步） */
  value?: boolean
  /** 手动指定键盘高度（px）；受控模式或取不到键盘 API 的环境用，>0 时优先于自动测量 */
  height?: number
  /** 额外偏移（rpx），叠加在键盘高度之上 */
  offset?: number
  /** 根节点自定义类 */
  customClass?: string
  /** 根节点自定义样式 */
  customStyle?: string
}

const props = withDefaults(defineProps<Props>(), {
  value: false,
  height: 0,
  offset: 0,
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'update:value', val: boolean): void
}>()

// 键盘高度（px）：小程序/App 走 onKeyboardHeightChange，H5 走 visualViewport
const keyboardHeightPx = ref(0)

// #ifndef H5
function onKeyboardChange(res: { height: number }) {
  keyboardHeightPx.value = res.height || 0
  emit('update:value', keyboardHeightPx.value > 0)
}
// #endif

// #ifdef H5
const visualViewport = typeof window !== 'undefined' ? (window as any).visualViewport : null
function onViewportResize() {
  const vh = visualViewport ? visualViewport.height : window.innerHeight
  keyboardHeightPx.value = Math.max(0, window.innerHeight - vh)
  emit('update:value', keyboardHeightPx.value > 0)
}
// #endif

onMounted(() => {
  // #ifndef H5
  uni.onKeyboardHeightChange && uni.onKeyboardHeightChange(onKeyboardChange)
  // #endif
  // #ifdef H5
  visualViewport && visualViewport.addEventListener('resize', onViewportResize)
  // #endif
})

onUnmounted(() => {
  // #ifndef H5
  uni.offKeyboardHeightChange && uni.offKeyboardHeightChange(onKeyboardChange)
  // #endif
  // #ifdef H5
  visualViewport && visualViewport.removeEventListener('resize', onViewportResize)
  // #endif
})

// 实际键盘高度：手动 height 优先，否则用实测值
const effectiveHeight = computed(() => (props.height > 0 ? props.height : keyboardHeightPx.value))
// 输入态：受控 value 或已实测/手动给到键盘高度
const active = computed(() => props.value || effectiveHeight.value > 0)
const paddingPx = computed(() =>
  active.value ? getKeyboardPadding(effectiveHeight.value, rpxToPx(props.offset)) : 0
)
const rootStyle = computed(() => ({
  paddingBottom: paddingPx.value > 0 ? `${paddingPx.value}px` : '',
}))
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-keyboard-avoid {
  width: 100%;
  box-sizing: border-box;
  transition: padding-bottom 0.2s ease;
}
</style>
