<template>
  <!-- 页面级水印：铺满视口、穿透点击（pointer-events:none），不拦截任何交互 -->
  <view class="dd-watermark" :class="customClass" :style="[{ zIndex }, customStyle]">
    <view
      v-for="(t, i) in tiles"
      :key="i"
      class="dd-watermark__item"
      :style="itemStyle(t)"
    >{{ text }}</view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
// z-index 统一取 libs/config/zIndex.js（水印属页面内容层，取 sticky 档，低于弹层）
import zIndexConfig from '../../libs/config/zIndex.js'
import { buildWatermarkTiles } from './watermark'

interface Props {
  /** 水印文字（支持多行用 \n 无效，纯文本） */
  text?: string
  /** 字号（px，屏幕像素；见下方说明） */
  fontSize?: number
  /** 文字颜色；留空则用主题文本主色 */
  color?: string
  /** 整体不透明度 0~1 */
  opacity?: number
  /** 倾斜角度（度） */
  rotate?: number
  /** 横向间距（px） */
  gapX?: number
  /** 纵向间距（px） */
  gapY?: number
  /** 层级（默认 sticky 档，低于弹层） */
  zIndex?: number
  customClass?: string
  customStyle?: Record<string, string | number> | string
}

const props = withDefaults(defineProps<Props>(), {
  text: '帝到KTV',
  fontSize: 16,
  color: '',
  opacity: 0.15,
  rotate: -20,
  gapX: 180,
  gapY: 140,
  zIndex: zIndexConfig.sticky,
  customClass: '',
  customStyle: '',
})

// 视口尺寸：一次读取（windowWidth/Height 为 px），供瓦片网格计算
// ponytail: 仅在 setup 读取一次，H5 窗口 resize/横竖屏切换不重算；升级路径 uni.onWindowResize 重新赋值
const readViewport = (): { w: number; h: number } => {
  try {
    const info: any = (uni as any).getWindowInfo ? (uni as any).getWindowInfo() : (uni as any).getSystemInfoSync()
    return { w: info?.windowWidth || 0, h: info?.windowHeight || 0 }
  } catch {
    return { w: 0, h: 0 }
  }
}
const { w, h } = readViewport()
const vw = ref(w)
const vh = ref(h)

const tiles = computed(() => buildWatermarkTiles(vw.value, vh.value, props.gapX, props.gapY))

// 逐瓦片内联样式：几何单位统一 px（平铺坐标基于 windowWidth/Height 的 px 直接测得，避免 rpx→px 二次换算漂移）
function itemStyle(t: { left: number; top: number }) {
  const s: Record<string, string | number> = {
    left: `${t.left}px`,
    top: `${t.top}px`,
    transform: `rotate(${props.rotate}deg)`,
    fontSize: `${props.fontSize}px`,
    opacity: props.opacity,
  }
  if (props.color) s.color = props.color
  return s
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-watermark {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;

  &__item {
    position: absolute;
    white-space: nowrap;
    font-weight: 500;
    color: var(--dd-text-primary, #{$dd-text-primary});
    user-select: none;
    pointer-events: none;
  }
}
</style>
