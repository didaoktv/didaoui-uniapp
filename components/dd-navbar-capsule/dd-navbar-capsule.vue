<template>
  <view
    class="dd-navbar-capsule"
    :class="[
      `dd-navbar-capsule--${variant}`,
      { 'dd-navbar-capsule--fixed': fixed },
      customClass,
    ]"
    :style="rootStyle"
  >
    <!-- 返回 -->
    <view
      v-if="showBack && variant !== 'close-only'"
      class="dd-navbar-capsule__btn dd-navbar-capsule__btn--back"
      @click="onBack"
    >
      <dd-icon name="arrow-left" class="dd-navbar-capsule__icon" />
    </view>

    <!-- 分隔线（仅 default 变体且两端都有按钮时出现） -->
    <view
      v-if="variant === 'default' && showBack && showMenu"
      class="dd-navbar-capsule__divider"
    ></view>

    <!-- 更多 -->
    <view
      v-if="showMenu && variant !== 'back-only'"
      class="dd-navbar-capsule__btn dd-navbar-capsule__btn--menu"
      @click="onMenu"
    >
      <dd-icon name="more" class="dd-navbar-capsule__icon" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getSafeArea, getCapsuleInfo } from '../../libs/host'
import zIndexConfig from '../../libs/config/zIndex.js'
import DdIcon from '../dd-icon/dd-icon.vue'

interface Props {
  /** 变体：双按钮 / 仅返回 / 仅更多 */
  variant?: 'default' | 'back-only' | 'close-only'
  /** 显示返回 */
  showBack?: boolean
  /** 显示更多 */
  showMenu?: boolean
  /** 固定到右上角（自动避开状态栏 / 原生胶囊；用于无原生导航栏时自绘） */
  fixed?: boolean
  /** 背景色（不传走玻璃拟态） */
  background?: string
  customClass?: string
  customStyle?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  showBack: true,
  showMenu: true,
  fixed: false,
  background: '',
  customClass: '',
  customStyle: '',
})

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'menu'): void
}>()

// 固定定位时：垂直中线对齐原生胶囊，右侧留原生胶囊间隙（微信真实值 / 其余端经验值）
// ponytail: 非微信端靠 getCapsuleInfo 的经验值兜底，天花板=各机型不精确，升级路径同 host.ts
const rootStyle = computed(() => {
  const base: Record<string, string | number> = {}
  if (props.background) base.background = props.background
  if (props.fixed) {
    const info = getCapsuleInfo()
    const top = getSafeArea().top + (info.navBarHeight - info.height) / 2
    const gap = info.reserveRight - info.width
    base.position = 'fixed'
    base.top = `${top}px`
    base.right = `${gap}px`
    base.zIndex = zIndexConfig.sticky
  }
  // 数组形式：base 对象在前、customStyle 字符串在后（后者可覆盖）
  return [base, props.customStyle]
})

function onBack(e: any) {
  e?.stopPropagation?.()
  emit('back')
  uni.navigateBack({
    delta: 1,
    fail: () => {
      // 返回栈为空时静默失败，交给使用方监听 back 自行处理
    },
  })
}

function onMenu(e: any) {
  e?.stopPropagation?.()
  emit('menu')
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-navbar-capsule {
  display: inline-flex;
  align-items: center;
  height: $dd-size-control-sm;
  padding: 0 $dd-space-1;
  box-sizing: border-box;
  border-radius: $dd-radius-full;
  @include dd-glass;
  border: 1px solid var(--dd-glass-border, #{$dd-glass-border});

  &--fixed {
    // 位置由 inline style 计算
  }
}

.dd-navbar-capsule__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: $dd-size-control-sm;
  height: 100%;
  border-radius: $dd-radius-full;

  &:active {
    background: var(--dd-surface-hover, #{$dd-surface-hover});
  }
}

.dd-navbar-capsule__divider {
  width: 1px;
  height: $dd-space-4;
  background: var(--dd-glass-border, #{$dd-glass-border});
}

// 返回箭头与“更多”统一走 dd-icon（字体图标，不用字符 / CSS 拼图）
.dd-navbar-capsule__icon {
  font-size: $dd-font-size-h4;
  color: var(--dd-text-primary, #{$dd-text-primary});
}
</style>
