<template>
  <view
    class="dd-status-bar"
    :class="customClass"
    :style="rootStyle"
  ></view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getStatusBarHeight } from '../../libs/utils'

interface Props {
  /** 背景色（不传则透明，交给页面底色） */
  background?: string
  customClass?: string
  customStyle?: string
}

const props = withDefaults(defineProps<Props>(), {
  background: '',
  customClass: '',
  customStyle: '',
})

// 状态栏高度走 JS（H5=0；小程序/App 读 statusBarHeight），src=`env()` 在部分端为 0 不可靠
const rootStyle = computed(() => {
  const h = `height:${getStatusBarHeight()}px;`
  const bg = props.background ? `background:${props.background};` : ''
  return `${h}${bg}${props.customStyle || ''}`
})
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-status-bar {
  width: 100%;
  flex: none;
}
</style>
