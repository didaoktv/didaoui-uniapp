<template>
  <!-- 固定行高虚拟列表：只渲染可视区 + 上下缓冲，容器高度必填（rpx）。
       ponytail: 仅支持等高行 + 定高容器；动态高度/不定高需改为实测+缓存（升级路径）。
       用法：<dd-virtual-list :items="songs" :item-height="120" :height="800" v-slot="{ item }">…</dd-virtual-list> -->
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
          :key="startIndex + i"
          class="dd-virtual-list__item"
          :style="{ height: itemHeightPx + 'px' }"
        >
          <slot :item="item" :index="startIndex + i"></slot>
        </view>
      </view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

interface Props {
  /** 全量数据 */
  items: any[]
  /** 单行高度（rpx） */
  itemHeight: number
  /** 容器可视高度（rpx） */
  height: number
  /** 上下各多渲染的缓冲条数，防快速滚动白屏 */
  buffer?: number
}

const props = withDefaults(defineProps<Props>(), {
  buffer: 3,
})

const emit = defineEmits<{
  (e: 'scroll', ev: any): void
  (e: 'scrolltolower'): void
}>()

const itemHeightPx = computed(() => uni.upx2px(props.itemHeight))
const heightPx = computed(() => uni.upx2px(props.height))
const scrollOffset = ref(0)

const totalHeight = computed(() => props.items.length * itemHeightPx.value)
const startIndex = computed(() =>
  Math.max(0, Math.floor(scrollOffset.value / itemHeightPx.value) - props.buffer),
)
const endIndex = computed(() =>
  Math.min(
    props.items.length,
    Math.ceil((scrollOffset.value + heightPx.value) / itemHeightPx.value) + props.buffer,
  ),
)
const offsetY = computed(() => startIndex.value * itemHeightPx.value)
const visibleItems = computed(() => props.items.slice(startIndex.value, endIndex.value))

function onScroll(e: any) {
  scrollOffset.value = e.detail.scrollTop
  emit('scroll', e)
}
function onReachBottom() {
  emit('scrolltolower')
}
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
