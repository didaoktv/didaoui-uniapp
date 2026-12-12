<template>
  <view
    class="dd-code-input"
    :class="{ 'dd-code-input--focus': isFocus, 'dd-code-input--disabled': disabled }"
  >
    <!-- 透明真实输入覆盖在格子上：点任意格都能唤起键盘（多端通用） -->
    <input
      class="dd-code-input__control"
      type="number"
      :style="{ zIndex: zIndexConfig.base }"
      :value="modelValue"
      :maxlength="length"
      :focus="isFocus"
      :disabled="disabled"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
    />
    <view class="dd-code-input__cells">
      <view
        v-for="(cell, i) in length"
        :key="i"
        class="dd-code-input__cell"
        :class="{
          'dd-code-input__cell--filled': !!modelValue[i],
          'dd-code-input__cell--active': isFocus && i === modelValue.length,
        }"
      >
        <text v-if="modelValue[i]" class="dd-code-input__char">{{
          mask ? '●' : modelValue[i]
        }}</text>
        <view v-else-if="isFocus && i === modelValue.length" class="dd-code-input__caret"></view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { sanitizeCode } from './code-input'
import zIndexConfig from '../../libs/config/zIndex.js'

interface Props {
  modelValue?: string
  /** 分格数量 */
  length?: number
  /** 自动聚焦 */
  focus?: boolean
  disabled?: boolean
  /** 密码模式（显示圆点） */
  mask?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  length: 6,
  focus: false,
  disabled: false,
  mask: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: string): void
  (e: 'change', val: string): void
  (e: 'finish', val: string): void
  (e: 'focus'): void
  (e: 'blur'): void
}>()

const isFocus = ref(props.focus)
watch(
  () => props.focus,
  (v) => (isFocus.value = v),
)

function setValue(val: string) {
  const next = sanitizeCode(val, props.length)
  emit('update:modelValue', next)
  emit('change', next)
  if (next.length === props.length) emit('finish', next)
}

function onInput(e: any) {
  setValue(e.detail.value)
}
function onFocus() {
  isFocus.value = true
  emit('focus')
}
function onBlur() {
  isFocus.value = false
  emit('blur')
}

defineExpose({
  focus: () => (isFocus.value = true),
  clear: () => setValue(''),
})
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-code-input {
  position: relative;
  width: 100%;

  &__control {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    opacity: 0;
  }

  &__cells {
    display: flex;
    flex-direction: row;
  }

  &__cell {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    height: $dd-size-control-md;
    background: var(--dd-surface-container, #{$dd-surface-container});
    border-radius: $dd-radius-md;
    border: 2rpx solid var(--dd-border-default, #{$dd-border-default});

    & + & {
      margin-left: $dd-space-2;
    }

    &--filled {
      border-color: var(--dd-border-strong, #{$dd-border-default});
    }

    &--active {
      border-color: var(--dd-primary, #{$dd-primary});
    }
  }

  &__char {
    font-size: $dd-font-size-h2;
    font-weight: $dd-font-weight-h2;
    color: var(--dd-text-primary, #{$dd-text-primary});
    line-height: 1;
  }

  &__caret {
    width: 2rpx;
    height: 40rpx;
    background: var(--dd-primary, #{$dd-primary});
    animation: dd-code-input-blink 1s step-end infinite;
  }

  &--disabled {
    opacity: 0.5;
  }
}

@keyframes dd-code-input-blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}
</style>
