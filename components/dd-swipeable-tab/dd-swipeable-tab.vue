<template>
  <view class="dd-swipe" :class="customClass" :style="customStyle">
    <dd-sticky :disabled="!sticky" :offset-top="stickyOffset">
      <view class="dd-swipe__header" :class="{ 'dd-swipe__header--sticky': sticky }">
        <view
          v-if="mode === 'fixed'"
          ref="trackRef"
          class="dd-swipe__track dd-swipe__track--fixed"
        >
          <view
            v-for="(opt, index) in options"
            :key="index"
            class="dd-swipe__item"
            :class="{
              'dd-swipe__item--active': index === modelValue,
              'dd-swipe__item--disabled': isDisabled(opt),
            }"
            @click="onSelect(index)"
          >
            <dd-icon v-if="iconOf(opt)" :name="iconOf(opt)" class="dd-swipe__icon" />
            <dd-badge
              v-if="isBadgeVisible(opt)"
              :type="badgeType(badgeOf(opt))"
              :content="badgeContent(badgeOf(opt))"
            >
              <text class="dd-swipe__label">{{ labelOf(opt) }}</text>
            </dd-badge>
            <text v-else class="dd-swipe__label">{{ labelOf(opt) }}</text>
          </view>
          <view class="dd-swipe__indicator" :style="indicatorStyle"></view>
        </view>

        <scroll-view
          v-if="mode === 'scrollable'"
          scroll-x
          class="dd-swipe__scroll"
          :scroll-left="scrollLeft"
          :scroll-with-animation="true"
        >
          <view ref="trackRef" class="dd-swipe__track dd-swipe__track--scroll">
            <view
              v-for="(opt, index) in options"
              :key="index"
              class="dd-swipe__item dd-swipe__item--scroll"
              :class="{
                'dd-swipe__item--active': index === modelValue,
                'dd-swipe__item--disabled': isDisabled(opt),
              }"
              @click="onSelect(index)"
            >
              <dd-icon v-if="iconOf(opt)" :name="iconOf(opt)" class="dd-swipe__icon" />
              <dd-badge
                v-if="isBadgeVisible(opt)"
                :type="badgeType(badgeOf(opt))"
                :content="badgeContent(badgeOf(opt))"
              >
                <text class="dd-swipe__label">{{ labelOf(opt) }}</text>
              </dd-badge>
              <text v-else class="dd-swipe__label">{{ labelOf(opt) }}</text>
            </view>
            <view class="dd-swipe__indicator" :style="indicatorStyle"></view>
          </view>
        </scroll-view>
        <view class="dd-swipe__divider"></view>
      </view>
    </dd-sticky>

    <view
      v-if="$slots.default"
      class="dd-swipe__pane"
      @touchstart="onTouchStart"
      @touchend="onTouchEnd"
    >
      <slot :active="modelValue" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onMounted, provide, ref, watch } from 'vue'
import DdIcon from '../dd-icon/dd-icon.vue'
import DdBadge from '../dd-badge/dd-badge.vue'
import DdSticky from '../dd-sticky/dd-sticky.vue'
import { rpxToPx } from '../../libs/function/index.js'
import type { SwipeableTabOption } from './swipeable-tab'

type TabItem = string | SwipeableTabOption

interface Props {
  modelValue?: number
  options?: TabItem[]
  mode?: 'fixed' | 'scrollable'
  lineWidth?: number
  /** 内容切换动画（默认开；无内容时无副作用） */
  animated?: boolean
  /** 内容区左右滑动切换标签 */
  swipeable?: boolean
  /** 标签栏吸顶 */
  sticky?: boolean
  /** 吸顶时距顶部偏移（rpx） */
  stickyOffset?: number
  /** 懒渲染：面板首次激活后才渲染，之后保留 */
  lazyRender?: boolean
  customClass?: string
  customStyle?: Record<string, string | number> | string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  options: () => [],
  mode: 'fixed',
  lineWidth: 0,
  animated: true,
  swipeable: false,
  sticky: false,
  stickyOffset: 0,
  lazyRender: false,
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: number): void
  (e: 'change', val: number): void
  (e: 'tab-click', index: number, option: TabItem): void
}>()

const instance = getCurrentInstance()
const indicatorStyle = ref({ width: '0px', transform: 'translateX(0px)' })
const scrollLeft = ref(0)

// === 内容面板上下文（供 dd-tab-pane 注入）===
const activeRef = computed(() => props.modelValue)
const animatedRef = computed(() => props.animated)
const lazyRef = computed(() => props.lazyRender)
const lastDir = ref<'next' | 'prev'>('next')
// ponytail: 注册按挂载顺序递增；整组卸载会归零。仅支持静态/整组重建的面板列表，
// 运行中动态增删中间面板会导致后续索引错位（如需再换成基于 vnode 的稳定 key 注册）。
let paneSeq = 0
function register() {
  const i = paneSeq
  paneSeq++
  return i
}
function unregister() {
  paneSeq = Math.max(0, paneSeq - 1)
}
provide('ddSwipeableTab', {
  active: activeRef,
  animated: animatedRef,
  lazyRender: lazyRef,
  lastDir,
  register,
  unregister,
})

// === 选项取值工具 ===
function labelOf(opt: TabItem): string {
  return typeof opt === 'string' ? opt : opt.label
}
function iconOf(opt: TabItem): string {
  return typeof opt === 'string' ? '' : opt.icon || ''
}
function badgeOf(opt: TabItem): string | number | boolean | undefined {
  return typeof opt === 'string' ? undefined : opt.badge
}
function isBadgeVisible(opt: TabItem): boolean {
  const b = badgeOf(opt)
  return b !== undefined && b !== false && b !== ''
}
function badgeType(b: string | number | boolean | undefined): 'dot' | 'number' | 'text' {
  return typeof b === 'number' ? 'number' : b === true ? 'dot' : 'text'
}
function badgeContent(b: string | number | boolean | undefined): string {
  return b === true || b === undefined ? '' : String(b)
}
function isDisabled(opt: TabItem): boolean {
  return typeof opt === 'object' && !!opt.disabled
}

function onSelect(index: number) {
  const opt = props.options[index]
  // tab-click 无论选中/禁用都触发（便于埋点），导航与 change 仅在可切换时发生
  emit('tab-click', index, opt)
  if (isDisabled(opt)) return
  if (index === props.modelValue) return
  lastDir.value = index > props.modelValue ? 'next' : 'prev'
  emit('update:modelValue', index)
  emit('change', index)
  measure()
}

// === 滑动手势切换（走 touchstart/touchend 判定方向，非跟手拖动）===
let startX = 0
let startY = 0
let tracking = false
function onTouchStart(e: any) {
  if (!props.swipeable) return
  const t = e.touches?.[0] || e.changedTouches?.[0]
  if (!t) return
  startX = t.clientX
  startY = t.clientY
  tracking = true
}
function onTouchEnd(e: any) {
  if (!props.swipeable || !tracking) return
  tracking = false
  const t = e.changedTouches?.[0]
  if (!t) return
  const dx = t.clientX - startX
  const dy = t.clientY - startY
  // 40px 阈值 + 横向位移需大于纵向，避免误触竖直滚动
  if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return
  const next = dx < 0 ? props.modelValue + 1 : props.modelValue - 1
  if (next < 0 || next >= props.options.length) return
  if (isDisabled(props.options[next])) return
  lastDir.value = dx < 0 ? 'next' : 'prev'
  emit('update:modelValue', next)
  emit('change', next)
  measure()
}

function measure() {
  nextTick(() => {
    const query = uni.createSelectorQuery().in(instance)
    const itemSel =
      props.mode === 'scrollable' ? '.dd-swipe__item--scroll' : '.dd-swipe__item'
    query
      .selectAll(itemSel)
      .boundingClientRect()
      .select('.dd-swipe__track')
      .boundingClientRect()
      .exec((res) => {
        const items = (res[0] || []) as UniApp.NodeInfo[]
        const track = res[1] as UniApp.NodeInfo
        if (!items.length || !track) return
        const target = items[props.modelValue]
        if (!target) return
        const itemLeft = (target.left || 0) - (track.left || 0)
        const itemWidth = target.width || 0
        const indWidth = props.lineWidth
          ? rpxToPx(props.lineWidth)
          : itemWidth * 0.6
        const indLeft = itemLeft + (itemWidth - indWidth) / 2
        indicatorStyle.value = {
          width: indWidth + 'px',
          transform: `translateX(${indLeft}px)`,
        }
        if (props.mode === 'scrollable') {
          const viewW = track.width || 0
          scrollLeft.value = Math.max(0, itemLeft + itemWidth / 2 - viewW / 2)
        }
      })
  })
}

onMounted(measure)
watch(() => props.modelValue, measure)
watch(() => props.options, measure)

// 隐藏态挂载（弹层/未激活 tab 内）后变可见时补测一次
defineExpose({ refresh: measure })
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-swipe {
  width: 100%;
}

.dd-swipe__header {
  position: relative;
}

.dd-swipe__header--sticky {
  background: var(--dd-surface, #{$dd-surface});
}

.dd-swipe__track {
  position: relative;
  height: 88rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
}

.dd-swipe__track--fixed {
  width: 100%;
  .dd-swipe__item {
    flex: 1;
  }
}

.dd-swipe__track--scroll {
  display: inline-flex;
  .dd-swipe__item--scroll {
    flex-shrink: 0;
    padding: 0 $dd-space-4;
  }
}

.dd-swipe__scroll {
  width: 100%;
  white-space: nowrap;
}

.dd-swipe__item {
  @include dd-flex-center;
  height: 100%;
  padding: 0 $dd-space-4;
  color: var(--dd-text-tertiary, #{$dd-text-tertiary});
  font-size: $dd-font-size-body;
  font-weight: 500;
  box-sizing: border-box;
  @include dd-transition(color 0.3s);

  &--active {
    color: var(--dd-primary-400, #{$dd-primary-400});
    font-weight: 600;
    .dd-swipe__label {
      text-shadow: 0 0 12px rgba($dd-primary-500, 0.5);
    }
  }

  &--disabled {
    opacity: 0.4;
    pointer-events: none;
  }
}

.dd-swipe__icon {
  margin-right: $dd-space-1;
  font-size: 32rpx;
}

.dd-swipe__label {
  line-height: $dd-line-height-body;
  @include dd-ellipsis(1);
}

.dd-swipe__indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  height: $dd-space-1;
  background: var(--dd-gradient-primary-h, #{$dd-gradient-primary-h});
  border-radius: $dd-radius-full;
  box-shadow: var(--dd-shadow-glow-gold-sm, #{$dd-shadow-glow-gold-sm});
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.dd-swipe__divider {
  height: 1px;
  background: var(--dd-rule, #{$dd-rule});
}

.dd-swipe__pane {
  width: 100%;
}
</style>
