<template>
  <!-- 虚拟列表：传 item-height 走等高快路径；不传则按实测高度支持变高行。
       ponytail: 变高模式先用估算高度渲染，滚动后实测回填并缓存到 heights；
       未做持续 ResizeObserver 跟踪，首屏新内容可能有一次「高估→实测」位移修正。
       升级路径：按 item id 缓存高度 + 监听单行尺寸变化。
       用法：<dd-virtual-list :items="songs" :item-height="120" :height="800" v-slot="{ item }">…</dd-virtual-list>
             变高：不传 item-height，给 :estimated-item-height 一个估算值即可。 -->
  <scroll-view
    class="dd-virtual-list"
    scroll-y
    :style="{ height: heightPx + 'px' }"
    @scroll="onScroll"
    @scrolltolower="onReachBottom"
  >
    <view class="dd-virtual-list__phantom" :style="{ height: totalHeight + 'px' }">
      <view class="dd-virtual-list__viewport" :style="{ transform: `translateY(${offsetY}px)` }">
        <view
          v-for="(item, i) in visibleItems"
          :key="renderStart + i"
          class="dd-virtual-list__item"
          :style="fixedPx != null ? { height: fixedPx + 'px' } : undefined"
        >
          <slot :item="item" :index="renderStart + i"></slot>
        </view>
      </view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onMounted, ref, watch } from 'vue'
import { buildOffsets, findStartIndex, findEndIndex } from './virtual-list'

interface Props {
  /** 全量数据 */
  items: any[]
  /** 单行高度（rpx）。提供则按等高快路径渲染；不传则按实测变高。 */
  itemHeight?: number
  /** 容器可视高度（rpx） */
  height: number
  /** 上下各多渲染的缓冲条数，防快速滚动白屏 */
  buffer?: number
  /** 变高模式下未实测前的估算行高（rpx），默认 100 */
  estimatedItemHeight?: number
}

const props = withDefaults(defineProps<Props>(), {
  buffer: 3,
  estimatedItemHeight: 100,
})

const emit = defineEmits<{
  (e: 'scroll', ev: any): void
  (e: 'scrolltolower'): void
}>()

const instance = getCurrentInstance()
const heightPx = computed(() => uni.upx2px(props.height))
const fixedPx = computed(() => (props.itemHeight != null ? uni.upx2px(props.itemHeight) : null))
const estimatePx = computed(() => uni.upx2px(props.estimatedItemHeight))
const scrollOffset = ref(0)
const heights = ref<number[]>([])

function seedHeights() {
  const n = props.items.length
  const fill = fixedPx.value != null ? fixedPx.value : estimatePx.value
  const next = heights.value.slice(0, n)
  while (next.length < n) next.push(fill)
  if (next.length !== heights.value.length) heights.value = next
}

const offsets = computed(() => {
  const n = props.items.length
  const h = heights.value
  const fill = fixedPx.value != null ? fixedPx.value : estimatePx.value
  const arr = new Array<number>(n)
  for (let i = 0; i < n; i++) arr[i] = h[i] ?? fill
  return buildOffsets(arr)
})

const startIndex = computed(() => findStartIndex(offsets.value, scrollOffset.value))
const renderStart = computed(() => Math.max(0, startIndex.value - props.buffer))
const endIndex = computed(() => findEndIndex(offsets.value, startIndex.value, heightPx.value))
const renderEnd = computed(() => Math.min(props.items.length, endIndex.value + props.buffer))
const offsetY = computed(() => offsets.value[renderStart.value] ?? 0)
const totalHeight = computed(() => offsets.value[props.items.length] ?? 0)
const visibleItems = computed(() => props.items.slice(renderStart.value, renderEnd.value))

let measureTimer: any = null
function scheduleMeasure() {
  if (fixedPx.value != null) return
  if (measureTimer) clearTimeout(measureTimer)
  measureTimer = setTimeout(measure, 16)
}

function measure() {
  if (fixedPx.value != null) return
  const q = uni.createSelectorQuery().in(instance?.proxy as any)
  q.selectAll('.dd-virtual-list__item')
    .boundingClientRect((res: any) => {
      if (!res || !res.length) return
      const next = heights.value.slice()
      let changed = false
      for (let i = 0; i < res.length; i++) {
        const real = renderStart.value + i
        const h = res[i] && res[i].height
        if (h > 0 && next[real] !== h) {
          next[real] = h
          changed = true
        }
      }
      if (changed) heights.value = next
    })
    .exec()
}

function onScroll(e: any) {
  scrollOffset.value = e.detail.scrollTop
  scheduleMeasure()
  emit('scroll', e)
}
function onReachBottom() {
  emit('scrolltolower')
}

watch(
  () => props.items.length,
  async () => {
    seedHeights()
    await nextTick()
    scheduleMeasure()
  },
  { immediate: true },
)

watch(fixedPx, () => {
  heights.value = []
  seedHeights()
})

onMounted(scheduleMeasure)
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-virtual-list {
  width: 100%;

  &__phantom {
    position: relative;
    width: 100%;
  }

  &__viewport {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
  }

  &__item {
    width: 100%;
    overflow: hidden;
    box-sizing: border-box;
  }
}
</style>
