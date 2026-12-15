<template>
  <view
    class="dd-champ"
    :class="[`dd-champ--${variant}`, `dd-champ--rank${rank}`]"
    @click="onClick"
  >
    <!-- PODIUM: 居中列，头像按名次缩放，底部台阶显示名次 -->
    <template v-if="variant === 'podium'">
      <view v-if="rank === 1" class="dd-champ__crown"><dd-icon name="medal" /></view>
      <view class="dd-champ__avatar" :style="avatarStyle">
        <image v-if="avatar" class="dd-champ__avatar-img" :src="avatar" mode="aspectFill" />
        <text v-else class="dd-champ__avatar-text">{{ initial }}</text>
      </view>
      <text class="dd-champ__name">{{ name }}</text>
      <text class="dd-champ__score">{{ score }}</text>
      <view class="dd-champ__stand">
        <text class="dd-champ__stand-num">{{ rank }}</text>
      </view>
    </template>

    <!-- HORIZONTAL: 行式，名次号+头像+名字+分数 -->
    <template v-else-if="variant === 'horizontal'">
      <text class="dd-champ__rank">{{ rank }}</text>
      <view class="dd-champ__avatar dd-champ__avatar--sm" :style="avatarStyle">
        <image v-if="avatar" class="dd-champ__avatar-img" :src="avatar" mode="aspectFill" />
        <text v-else class="dd-champ__avatar-text">{{ initial }}</text>
      </view>
      <text class="dd-champ__name dd-champ__name--inline">{{ name }}</text>
      <text class="dd-champ__score dd-champ__score--inline">{{ score }}</text>
    </template>

    <!-- LIST: 无边框行，分数右对齐 -->
    <template v-else>
      <text class="dd-champ__rank">{{ rank }}</text>
      <view class="dd-champ__avatar dd-champ__avatar--sm" :style="avatarStyle">
        <image v-if="avatar" class="dd-champ__avatar-img" :src="avatar" mode="aspectFill" />
        <text v-else class="dd-champ__avatar-text">{{ initial }}</text>
      </view>
      <text class="dd-champ__name dd-champ__name--inline">{{ name }}</text>
      <text class="dd-champ__score dd-champ__score--inline dd-champ__score--right">{{ score }}</text>
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DdIcon from '../dd-icon/dd-icon.vue'

interface Props {
  variant?: 'podium' | 'horizontal' | 'list'
  rank?: number
  name?: string
  score?: string | number
  avatar?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'podium',
  rank: 1,
  name: '',
  score: '',
  avatar: '',
})

const emit = defineEmits<{ (e: 'click', val: { rank: number }): void }>()

// podium 头像尺寸（rpx）: rank1 128 / rank2 104 / rank3 88
const podiumSizeMap: Record<number, number> = { 1: 128, 2: 104, 3: 88 }

const avatarStyle = computed(() => {
  const size = props.variant === 'podium' ? (podiumSizeMap[props.rank] || 128) : 80
  return {
    width: `${size}rpx`,
    height: `${size}rpx`,
  }
})

const initial = computed(() => {
  if (!props.name) return ''
  return props.name.charAt(0).toUpperCase()
})

function onClick() {
  emit('click', { rank: props.rank })
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-champ {
  box-sizing: border-box;
}

// === 名次数字：前三用奖牌色，其余弱化（参考抖音热榜：大号数字 + 单一强调色） ===
.dd-champ__rank {
  flex-shrink: 0;
  min-width: $dd-size-icon-lg;
  text-align: center;
  font-size: $dd-font-size-h4;
  font-weight: 600;
  line-height: $dd-line-height-h4;
  color: var(--dd-text-tertiary, #{$dd-text-tertiary});
  @include dd-num-tabular;
}

.dd-champ--rank1 .dd-champ__rank,
.dd-champ--rank1 .dd-champ__stand-num {
  color: var(--dd-medal-gold, #{$dd-medal-gold});
}
.dd-champ--rank2 .dd-champ__rank,
.dd-champ--rank2 .dd-champ__stand-num {
  color: var(--dd-medal-silver, #{$dd-medal-silver});
}
.dd-champ--rank3 .dd-champ__rank,
.dd-champ--rank3 .dd-champ__stand-num {
  color: var(--dd-medal-bronze, #{$dd-medal-bronze});
}

// === 头像：默认中性描边，前三名套奖牌色 ===
.dd-champ__avatar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  overflow: hidden;
  border: 4rpx solid var(--dd-border-default, #{$dd-border-default});
  background: var(--dd-surface-container-high, #{$dd-surface-container-high});
  box-sizing: border-box;

  &--sm {
    border-width: 2rpx;
  }
}

.dd-champ__avatar-img {
  width: 100%;
  height: 100%;
}

.dd-champ__avatar-text {
  font-size: $dd-font-size-h3;
  font-weight: 600;
  line-height: 1;
  color: var(--dd-text-primary, #{$dd-text-primary});
}

.dd-champ--rank1 .dd-champ__avatar {
  border-color: var(--dd-medal-gold, #{$dd-medal-gold});
}
.dd-champ--rank2 .dd-champ__avatar {
  border-color: var(--dd-medal-silver, #{$dd-medal-silver});
}
.dd-champ--rank3 .dd-champ__avatar {
  border-color: var(--dd-medal-bronze, #{$dd-medal-bronze});
}

// === 文本 ===
.dd-champ__name {
  font-size: $dd-font-size-body;
  font-weight: 600;
  line-height: $dd-line-height-body;
  color: var(--dd-text-primary, #{$dd-text-primary});
  @include dd-ellipsis(1);

  &--inline {
    flex: 1;
    min-width: 0;
    margin-left: $dd-space-2;
  }
}

.dd-champ__score {
  font-size: $dd-font-size-caption;
  font-weight: 500;
  line-height: $dd-line-height-caption;
  color: var(--dd-text-secondary, #{$dd-text-secondary});
  @include dd-num-tabular;

  &--inline {
    flex-shrink: 0;
    margin-left: $dd-space-2;
  }

  &--right {
    margin-left: auto;
    text-align: right;
  }
}

// === PODIUM ===
.dd-champ--podium {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $dd-space-1;
  padding: $dd-space-3 $dd-space-2 $dd-space-2;

  .dd-champ__score {
    font-size: $dd-font-size-h4;
    font-weight: 600;
    line-height: $dd-line-height-h4;
    color: var(--dd-text-primary, #{$dd-text-primary});
  }
}

.dd-champ__crown {
  font-size: $dd-size-icon-md;
  line-height: 1;
  color: var(--dd-medal-gold, #{$dd-medal-gold});
}

.dd-champ__stand {
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: center;
  height: $dd-space-5;
  margin-top: $dd-space-1;
  border-radius: $dd-radius-md;
  background: var(--dd-surface-container-high, #{$dd-surface-container-high});
}

.dd-champ--podium.dd-champ--rank1 .dd-champ__stand {
  height: $dd-space-7;
}
.dd-champ--podium.dd-champ--rank2 .dd-champ__stand {
  height: $dd-space-6;
}

.dd-champ__stand-num {
  font-size: $dd-font-size-h3;
  font-weight: 600;
  line-height: 1;
  color: var(--dd-text-tertiary, #{$dd-text-tertiary});
  @include dd-num-tabular;
}

// === HORIZONTAL ===
.dd-champ--horizontal {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: $dd-space-2;
  padding: $dd-space-3 $dd-space-4;
  border: 1px solid var(--dd-border-default, #{$dd-border-default});
  border-radius: $dd-radius-lg;
  background: var(--dd-bg-elevated, #{$dd-bg-elevated});
  @include dd-transition(background-color 0.2s ease);

  &:active {
    background: var(--dd-surface-hover, #{$dd-surface-hover});
  }
}

// === LIST ===
.dd-champ--list {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: $dd-space-2;
  padding: $dd-space-3 $dd-space-2;
  @include dd-hairline-bottom;
  @include dd-transition(background-color 0.2s ease);

  &:active {
    background: var(--dd-surface-hover, #{$dd-surface-hover});
  }
}
</style>
