<template>
  <!-- 页面骨架：navbar + 滚动内容 + 吸底 footer 三段式；只组合 dd-navbar/dd-scroll-view/dd-safe-area，自身不算宿主数值 -->
  <view class="dd-page" :class="customClass" :style="customStyle">
    <!-- 导航区：内置 dd-navbar 或自定义 header 插槽 -->
    <view v-if="navbar" class="dd-page__header">
      <dd-navbar
        :fixed="false"
        :placeholder="false"
        :title="title"
        :show-back="showBack"
        :border="border"
        :safe-area-inset-top="!embedded"
        v-bind="navProps"
        @back="onBack"
      >
        <template v-if="$slots['nav-left']" #left><slot name="nav-left" /></template>
        <template v-if="$slots['nav-right']" #right><slot name="nav-right" /></template>
        <template v-if="$slots['nav-title']" #default><slot name="nav-title" /></template>
        <template v-if="$slots['nav-below']" #below><slot name="nav-below" /></template>
      </dd-navbar>
    </view>
    <view v-else-if="$slots.header" class="dd-page__header">
      <slot name="header" />
    </view>

    <!-- 内容区 -->
    <view class="dd-page__body">
      <dd-scroll-view
        v-if="scroll"
        ref="scrollRef"
        :offset-top="0"
        custom-style="height:100%"
        @scroll="onScroll"
        @scrolltolower="onScrollLower"
        @scrolltoupper="onScrollUpper"
      >
        <slot />
      </dd-scroll-view>
      <view v-else class="dd-page__plain">
        <slot />
      </view>
    </view>

    <!-- 吸底区（内置底部安全区占位） -->
    <view v-if="$slots.footer" class="dd-page__footer">
      <slot name="footer" />
      <dd-safe-area position="bottom" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DdNavbar from '../dd-navbar/dd-navbar.vue'
import DdScrollView from '../dd-scroll-view/dd-scroll-view.vue'
import DdSafeArea from '../dd-safe-area/dd-safe-area.vue'

interface Props {
  /** 是否用内置 dd-navbar 做导航区 */
  navbar?: boolean
  /** 嵌入模式：去掉状态栏占位（页面已被外层导航包裹时用） */
  embedded?: boolean
  /** 内容区是否滚动（true 用 dd-scroll-view 包裹） */
  scroll?: boolean
  /** 透传 dd-navbar 的标题 */
  title?: string
  /** 透传 dd-navbar 的返回按钮 */
  showBack?: boolean
  /** 透传 dd-navbar 的底部分割线 */
  border?: boolean
  /** 其余任意 dd-navbar props（如 transparent/backText/fallbackPath） */
  navProps?: Record<string, any>
  /** 根节点自定义类 */
  customClass?: string
  /** 根节点自定义样式 */
  customStyle?: string
}

const props = withDefaults(defineProps<Props>(), {
  navbar: true,
  embedded: false,
  scroll: true,
  title: '',
  showBack: true,
  border: true,
  navProps: () => ({}),
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'scroll', ev: any): void
  (e: 'scrolltolower'): void
  (e: 'scrolltoupper'): void
}>()

const scrollRef = ref<InstanceType<typeof DdScrollView> | null>(null)

function onBack() {
  emit('back')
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

/** 回顶/跳转，转交内容区 dd-scroll-view；可接 dd-backtop */
function scrollTo(top: number) {
  scrollRef.value?.scrollTo(top)
}

defineExpose({ scrollTo })
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: var(--dd-bg, #{$dd-bg});

  &__header {
    flex: none;
    width: 100%;
  }

  &__body {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  &__plain {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  &__footer {
    flex: none;
    width: 100%;
  }
}
</style>
