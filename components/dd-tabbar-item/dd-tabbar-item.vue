<template>
  <view
    class="dd-tabbar-item"
    :class="{
      'dd-tabbar-item--pill': !!pillBg,
      'dd-tabbar-item--indicator': indicatorOn,
      'dd-tabbar-item--active': isActive,
    }"
    :style="{
      color: isActive ? activeColor : inactiveColor,
      backgroundColor: isActive && pillBg ? pillBg : 'transparent',
    }"
    @click="onClick"
  >
    <view v-if="showIndicator" class="dd-tabbar-item__indicator"></view>
    <view class="dd-tabbar-item__icon-wrap">
      <slot name="icon" :active="isActive">
        <dd-icon :name="icon" class="dd-tabbar-item__icon" />
      </slot>
      <view v-if="badge" class="dd-tabbar-item__badge">
        <text class="dd-tabbar-item__badge-text">{{ badge }}</text>
      </view>
      <view v-else-if="dot" class="dd-tabbar-item__dot"></view>
    </view>
    <text class="dd-tabbar-item__label">
      <slot>{{ label }}</slot>
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import DdIcon from '../dd-icon/dd-icon.vue'

interface Props {
  name?: string | number
  icon?: string
  label?: string
  dot?: boolean
  badge?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  name: '',
  icon: '',
  label: '',
  dot: false,
  badge: '',
})

const ctx = inject<any>('ddTabbar', null)
const fallbackIdx = ref(ctx ? ctx.register() : 0)

const identity = computed(() =>
  props.name !== '' && props.name !== undefined ? props.name : fallbackIdx.value
)

const isActive = computed(() =>
  ctx ? ctx.active.value === identity.value : false
)
const activeColor = computed(() => (ctx ? ctx.activeColor.value : '#F5A623'))
const inactiveColor = computed(() =>
  ctx ? ctx.inactiveColor.value : '#9E9E9E'
)
// 父级配置了 activeBg 时，整项按胶囊块渲染，选中态铺底色
const pillBg = computed(() => (ctx?.activeBg ? ctx.activeBg.value : ''))
// 父级开启 indicator 时，激活项顶部显示渐变指示条 + 图标辉光
const indicatorOn = computed(() => !!(ctx?.indicator && ctx.indicator.value))
const showIndicator = computed(() => indicatorOn.value && isActive.value)

function onClick() {
  ctx?.onItemClick(identity.value)
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-tabbar-item {
  flex: 1;
  height: 100%;
  @include dd-flex-center;
  flex-direction: column;
  gap: $dd-space-1;
  box-sizing: border-box;
  position: relative;
  @include dd-transition(color 0.3s, background-color 0.3s);

  // 胶囊块：父级给了 activeBg 时启用，选中态铺底色形成托底胶囊
  &--pill {
    margin: $dd-space-1;
    height: calc(100% - #{$dd-space-2});
    border-radius: $dd-radius-full;
  }

  &__icon-wrap {
    position: relative;
    width: 40rpx;
    height: 40rpx;
    @include dd-flex-center;
  }

  &__icon {
    font-size: 40rpx;
    line-height: 1;
  }

  &__label {
    font-size: 20rpx;
    line-height: $dd-line-height-overline;
    @include dd-ellipsis(1);
  }

  &__badge {
    position: absolute;
    top: 0;
    right: 0;
    transform: translate(40%, -50%);
    min-width: $dd-space-4;
    height: $dd-space-4;
    padding: 0 $dd-space-1;
    border-radius: $dd-radius-full;
    background: var(--dd-error, #{$dd-error});
    @include dd-flex-center;
  }

  &__badge-text {
    color: $dd-color-white;
    font-size: 20rpx;
    line-height: 1;
  }

  &__dot {
    position: absolute;
    top: -$dd-space-1;
    right: -$dd-space-1;
    width: $dd-space-2;
    height: $dd-space-2;
    border-radius: 50%;
    background: var(--dd-error, #{$dd-error});
  }

  // 顶部渐变指示条（源自 dd-navigation）
  &__indicator {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: $dd-space-5;
    height: $dd-space-1;
    border-radius: 0 0 $dd-radius-sm $dd-radius-sm;
    background: var(--dd-gradient-primary-h, #{$dd-gradient-primary-h});
    box-shadow: var(--dd-shadow-glow-gold-sm, #{$dd-shadow-glow-gold-sm});
  }

  // 开启 indicator 时的激活辉光（图标 text-shadow + 文案加粗）
  &--active.dd-tabbar-item--indicator {
    .dd-tabbar-item__icon {
      text-shadow: 0 0 12px rgba($dd-primary-500, 0.5);
    }
    .dd-tabbar-item__label {
      font-weight: 500;
    }
  }
}
</style>
