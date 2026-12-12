<template>
  <!-- 滚动容器：把「导航栏之下的一块滚动区」封装好——高度按 --dd-scroll-h 注入，
       offsetTop='navbar' 时自动取导航整高，省去消费方手写 calc(100vh - navbar) -->
  <view class="dd-scroll-view" :class="customClass" :style="[rootStyle, customStyle]">
    <!-- 下拉刷新模式：复用 dd-pull-refresh（其内部自带纵向 scroll-view + 触底 loadmore） -->
    <dd-pull-refresh
      v-if="refresh"
      :model-value="isRefreshing"
      :lower-threshold="lowerThreshold"
      @refresh="onRefresh"
      @loadmore="onScrollLower"
    >
      <slot />
    </dd-pull-refresh>

    <scroll-view
      v-else
      class="dd-scroll-view__inner"
      :scroll-y="scrollY"
      :scroll-x="scrollX"
      :scroll-top="scrollTop"
      :scroll-with-animation="scrollWithAnimation"
      :lower-threshold="lowerThresholdPx"
      :enhanced="enhanced"
      :show-scrollbar="showScrollbar"
      @scroll="onScroll"
      @scrolltolower="onScrollLower"
      @scrolltoupper="onScrollUpper"
    >
      <slot />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { rpxToPx } from '../../libs/function/index.js'
import { getNavBarHeight } from '../../libs/host'
import DdPullRefresh from '../dd-pull-refresh/dd-pull-refresh.vue'

interface Props {
  /** 纵向滚动 */
  scrollY?: boolean
  /** 横向滚动 */
  scrollX?: boolean
  /** 顶部让位高度：number(rpx) 或 'navbar'（自动取导航整高） */
  offsetTop?: number | 'navbar'
  /** 触底阈值（rpx） */
  lowerThreshold?: number
  /** 启用下拉刷新（复用 dd-pull-refresh，纵向） */
  refresh?: boolean
  /** 刷新中（受控；配 refresh 使用，负责收起刷新态） */
  refreshing?: boolean
  /** 开启增强特性（原生透传） */
  enhanced?: boolean
  /** 显示滚动条（原生透传） */
  showScrollbar?: boolean
  /** 滚动动画（配合 scrollTo 回顶） */
  scrollWithAnimation?: boolean
  /** 根节点自定义类 */
  customClass?: string
  /** 根节点自定义样式（可传 height:100% 让其在 flex 父级内填满） */
  customStyle?: string
}

const props = withDefaults(defineProps<Props>(), {
  scrollY: true,
  scrollX: false,
  offsetTop: 'navbar',
  lowerThreshold: 50,
  refresh: false,
  refreshing: false,
  enhanced: false,
  showScrollbar: true,
  scrollWithAnimation: false,
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'scroll', ev: any): void
  (e: 'scrolltolower'): void
  (e: 'scrolltoupper'): void
  (e: 'refreshed'): void
  (e: 'update:refreshing', val: boolean): void
}>()

const offsetPx = computed(() =>
  props.offsetTop === 'navbar' ? getNavBarHeight() : rpxToPx(Number(props.offsetTop) || 0)
)
const lowerThresholdPx = computed(() => rpxToPx(props.lowerThreshold))

// 高度用 CSS 变量注入；customStyle 里再给 height 可覆盖本值（多用于 dd-page flex 内填满）
const rootStyle = computed(() => ({
  '--dd-scroll-h': `calc(100vh - ${offsetPx.value}px)`,
  height: 'var(--dd-scroll-h)',
}))

const scrollTop = ref(0)

// 刷新态：拉下即置 true，使用方通过 v-model:refreshing 在数据回来后置 false 收起
// ponytail: 天花板=需受控收尾；不绑 v-model:refreshing 会停在下拉 loading
const isRefreshing = ref(props.refreshing)
watch(
  () => props.refreshing,
  (val) => {
    isRefreshing.value = val
  }
)

/** 回顶/跳转到指定位置（px）；可接 dd-backtop */
function scrollTo(top: number) {
  scrollTop.value = top
}

function onScroll(ev: any) {
  emit('scroll', ev)
}
function onScrollLower() {
  emit('scrolltolower')
}
function onScrollUpper() {
  emit('scrolltoupper')
}
function onRefresh() {
  isRefreshing.value = true
  emit('update:refreshing', true)
  emit('refreshed')
}

defineExpose({ scrollTo, scrollTop })
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-scroll-view {
  position: relative;
  width: 100%;
  height: var(--dd-scroll-h);

  &__inner {
    width: 100%;
    height: 100%;
  }
}
</style>
