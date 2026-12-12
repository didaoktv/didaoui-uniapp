<template>
  <view class="dd-video" :class="customClass" :style="containerStyle">
    <video
      class="dd-video__inner"
      :src="src"
      :poster="poster"
      :controls="controls"
      :autoplay="autoplay"
      :muted="muted"
      :loop="loop"
      :live="live"
      :object-fit="objectFit"
      :initial-time="initialTime"
      @play="onPlay"
      @pause="onPause"
      @ended="onEnded"
      @timeupdate="onTimeUpdate"
      @error="onError"
    ></video>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type ObjectFit = 'contain' | 'fill' | 'cover'

interface Props {
  src?: string
  poster?: string
  controls?: boolean
  autoplay?: boolean
  muted?: boolean
  loop?: boolean
  objectFit?: ObjectFit
  /** 直播模式（无进度条） */
  live?: boolean
  /** 初始播放进度（秒） */
  initialTime?: number
  width?: string | number
  height?: string | number
  customClass?: string
  customStyle?: Record<string, string>
}

const props = withDefaults(defineProps<Props>(), {
  src: '',
  poster: '',
  controls: true,
  autoplay: false,
  muted: false,
  loop: false,
  objectFit: 'contain',
  live: false,
  initialTime: 0,
  width: '100%',
  height: '420rpx',
  customClass: '',
  customStyle: () => ({}),
})

const emit = defineEmits<{
  (e: 'play', ev: any): void
  (e: 'pause', ev: any): void
  (e: 'ended', ev: any): void
  (e: 'timeupdate', ev: any): void
  (e: 'error', ev: any): void
}>()

function toSize(v: string | number): string {
  return typeof v === 'number' ? `${v}rpx` : v
}

const containerStyle = computed(() => ({
  width: toSize(props.width),
  height: toSize(props.height),
  ...props.customStyle,
}))

function onPlay(ev: any) {
  emit('play', ev)
}
function onPause(ev: any) {
  emit('pause', ev)
}
function onEnded(ev: any) {
  emit('ended', ev)
}
function onTimeUpdate(ev: any) {
  emit('timeupdate', ev)
}
function onError(ev: any) {
  emit('error', ev)
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-video {
  position: relative;
  overflow: hidden;
  border-radius: $dd-radius-lg;
  background: var(--dd-neutral-950, #{$dd-neutral-950});

  &__inner {
    display: block;
    width: 100%;
    height: 100%;
  }
}
</style>
