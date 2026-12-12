<template>
  <view class="dd-placeholder" :class="customClass" :style="rootStyle"></view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getNavBarHeight } from '../../libs/host'
import { getStatusBarHeight } from '../../libs/utils'

interface Props {
  /** 占位类型：自定义高度（rpx）/ 导航栏整高 / 状态栏高度 */
  type?: 'custom' | 'navbar' | 'status-bar'
  /** type=custom 时的高度（rpx） */
  height?: number
  /** 背景色（不传透明） */
  background?: string
  customClass?: string
  customStyle?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'custom',
  height: 0,
  background: '',
  customClass: '',
  customStyle: '',
})

const rootStyle = computed(() => {
  let h: string
  if (props.type === 'navbar') h = `${getNavBarHeight()}px`
  else if (props.type === 'status-bar') h = `${getStatusBarHeight()}px`
  else h = `${props.height}rpx`
  const bg = props.background ? `background:${props.background};` : ''
  return `height:${h};${bg}${props.customStyle || ''}`
})
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-placeholder {
  width: 100%;
  flex: none;
}
</style>
