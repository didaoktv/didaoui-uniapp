<template>
  <view v-if="!closed" class="dd-notice" :style="rootStyle" @click="onClick">
    <slot name="left">
      <dd-icon v-if="leftIcon" :name="leftIcon" class="dd-notice__icon" />
    </slot>
    <view class="dd-notice__body">
      <view
        class="dd-notice__track"
        :class="{ 'dd-notice__track--scroll': scrollable }"
        :style="scrollable ? { animationDuration: `${speed}s` } : undefined"
      >
        <text class="dd-notice__text">{{ text }}</text>
        <text v-if="scrollable" class="dd-notice__text">{{ text }}</text>
      </view>
    </view>
    <view v-if="closable" class="dd-notice__close" @click.stop="onClose">
      <dd-icon name="cross" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import DdIcon from '../dd-icon/dd-icon.vue'

interface Props {
  /** 通告文本 */
  text?: string
  /** 是否滚动（文本超宽时建议开）；关闭则静态展示，超宽被裁切 */
  scrollable?: boolean
  /** 左侧图标名 */
  leftIcon?: string
  /** 是否可关闭 */
  closable?: boolean
  /** 滚动一圈耗时（秒）；ponytail: 固定时长不随文本长度自适应，超长文本可调大 */
  speed?: number
  /** 覆盖背景色 */
  background?: string
  /** 覆盖文字色 */
  color?: string
}

const props = withDefaults(defineProps<Props>(), {
  text: '',
  scrollable: true,
  leftIcon: '',
  closable: false,
  speed: 8,
  background: '',
  color: '',
})

const emit = defineEmits<{
  (e: 'click', ev: any): void
  (e: 'close'): void
}>()

const closed = ref(false)

const rootStyle = computed(() => {
  const s: string[] = []
  if (props.background) s.push(`background:${props.background}`)
  if (props.color) s.push(`color:${props.color}`)
  return s.join(';')
})

function onClick(e: any) {
  emit('click', e)
}
function onClose() {
  closed.value = true
  emit('close')
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-notice {
  display: flex;
  align-items: center;
  gap: $dd-space-2;
  width: 100%;
  box-sizing: border-box;
  padding: $dd-space-2 $dd-space-3;
  background: rgba($dd-warning, 0.14);
  color: var(--dd-warning-400, #{$dd-warning-400});
  font-size: $dd-font-size-caption;
  line-height: $dd-line-height-caption;
  border-radius: $dd-radius-sm;

  &__icon {
    font-size: $dd-font-size-body;
    flex: none;
  }

  &__body {
    flex: 1;
    overflow: hidden;
  }

  &__track {
    display: inline-flex;
    white-space: nowrap;
    will-change: transform;

    &--scroll {
      animation: dd-notice-marquee 8s linear infinite;
    }
  }

  &__text {
    // 两份文本同宽，translateX(-50%) 恰好一份，滚动无缝
    // uni-app H5 的 uni-text 默认 white-space: pre-line 会覆盖父级继承的 nowrap，必须显式声明
    white-space: nowrap;
    padding-right: $dd-space-6;
  }

  &__close {
    flex: none;
    display: flex;
    align-items: center;
    padding-left: $dd-space-1;
  }
}

@keyframes dd-notice-marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}
</style>
