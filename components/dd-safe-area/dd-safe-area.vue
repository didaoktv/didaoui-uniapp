<template>
  <!-- 安全区占位：bottom 吃 env(safe-area-inset-bottom)（全面屏底部 Home 条）；
       top 用 JS 读 safeAreaInsets/statusBarHeight，兜住小程序 env(top) 恒 0 的问题 -->
  <view class="dd-safe-area" :class="`dd-safe-area--${position}`" :style="rootStyle"></view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

interface Props {
  /** 占位方向：top 顶部（状态栏/刘海）/ bottom 底部（Home 条）/ both 上下一次给 */
  position?: 'top' | 'bottom' | 'both'
  /** 可选背景色，如自定义导航栏同色 */
  background?: string
}

const props = withDefaults(defineProps<Props>(), {
  position: 'bottom',
  background: '',
})

// top 的毫米级兜底值（px）；小程序 env(safe-area-inset-top) 常为 0，必须走 JS
const topInset = ref(0)
onMounted(() => {
  const info: any = (uni as any).getWindowInfo
    ? (uni as any).getWindowInfo()
    : (uni as any).getSystemInfoSync()
  topInset.value = info?.safeAreaInsets?.top || info?.statusBarHeight || 0
})

const rootStyle = computed(() => {
  const bg = props.background ? `background:${props.background};` : ''
  // top / both 且拿到非零 inset 时注入 height；env 在该端为 0，不会叠加
  const needTop = props.position === 'top' || props.position === 'both'
  if (needTop && topInset.value > 0) return `${bg}height:${topInset.value}px;`
  return bg
})
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-safe-area {
  width: 100%;
  flex: none;

  &--bottom {
    padding-bottom: constant(safe-area-inset-bottom);
    padding-bottom: env(safe-area-inset-bottom);
  }

  &--top {
    // 小程序/App 由 JS 注入 height；H5 无 inset 时退回 env
    padding-top: constant(safe-area-inset-top);
    padding-top: env(safe-area-inset-top);
  }

  &--both {
    padding-top: constant(safe-area-inset-top);
    padding-top: env(safe-area-inset-top);
    padding-bottom: constant(safe-area-inset-bottom);
    padding-bottom: env(safe-area-inset-bottom);
  }
}
</style>
