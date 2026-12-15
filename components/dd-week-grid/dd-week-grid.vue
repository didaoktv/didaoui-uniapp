<template>
  <view class="dd-week-grid">
    <view
      v-for="d in days"
      :key="d.date"
      class="dd-week-grid__row"
      :class="{
        'dd-week-grid__row--rest': d.dayType === 'REST' && !defaultHint,
        'dd-week-grid__row--today': d.date === today,
      }"
      hover-class="dd-week-grid__row--pressed"
      :hover-stay-time="60"
      @click="onDayTap(d)"
    >
      <view class="dd-week-grid__date">
        <text class="dd-week-grid__weekday">{{ weekdayLabel(d.date) }}</text>
        <text
          class="dd-week-grid__mday"
          :class="{ 'dd-week-grid__mday--today': d.date === today }"
        >
          {{ d.date === today ? '今天' : d.date.slice(5) }}
        </text>
      </view>
      <view class="dd-week-grid__body">
        <text v-if="d.dayType === 'REST' && !defaultHint" class="dd-week-grid__rest">休息</text>
        <view v-else class="dd-week-grid__axis-wrap">
          <view class="dd-week-grid__axis">
            <view
              v-for="(p, k) in AXIS_TICKS"
              :key="`t${k}`"
              class="dd-week-grid__tick"
              :style="{ left: `${p}%` }"
            ></view>
            <template v-for="(s, i) in d.shifts" :key="s.id ?? i">
              <view
                v-if="s.endTime"
                class="dd-week-grid__block"
                :class="[
                  `dd-week-grid__block--${toneOf(s.startTime)}`,
                  { 'dd-week-grid__block--open': crossesDay(s) },
                ]"
                :style="axisMainStyle(s, templates)"
                :aria-label="`${shiftName(s, templates)} ${shiftTime(s)}`"
              >
                <text class="dd-week-grid__name">{{ shiftName(s, templates) }}</text>
              </view>
              <view
                v-if="crossesDay(s)"
                class="dd-week-grid__block dd-week-grid__block--tail"
                :class="`dd-week-grid__block--${toneOf(s.startTime)}`"
                :style="axisTailStyle(s, templates)"
              ></view>
            </template>
            <!-- 未排班日（REST 且无班次）：灰色虚框提示门店默认班，仅展示不入库 -->
            <template v-if="d.dayType === 'REST' && defaultHint">
              <view
                class="dd-week-grid__block dd-week-grid__block--default"
                :class="{ 'dd-week-grid__block--open': defaultAxis && defaultAxis.tail > 0 }"
                :style="defaultMainStyle(defaultAxis)"
                :aria-label="`默认班 ${defaultShiftText(defaultHint)}`"
              >
                <text class="dd-week-grid__name">默认班</text>
              </view>
              <view
                v-if="defaultAxis && defaultAxis.tail > 0"
                class="dd-week-grid__block dd-week-grid__block--tail dd-week-grid__block--default"
                :style="defaultTailStyle(defaultAxis)"
              ></view>
            </template>
          </view>
          <view class="dd-week-grid__labels">
            <text
              v-for="h in AXIS_LABELS"
              :key="h"
              class="dd-week-grid__label"
              :class="{
                'dd-week-grid__label--start': h === 0,
                'dd-week-grid__label--end': h === 24,
              }"
              :style="{ left: `${(h / 24) * 100}%` }"
            >
              {{ h }}
            </text>
          </view>
        </view>
      </view>
      <view class="dd-week-grid__arrow"><dd-icon name="arrow" size="24rpx" /></view>
    </view>
  </view>
</template>

<script setup lang="ts">
/**
 * dd-week-grid — 周视图排班网格（一天一行，行内 24h 时间轴，与管理端「班次模板」迷你轴同口径）。
 * 输入 days 契约（服务端补齐 7 天）；休息日 dayType=REST 且 shifts 为空，前端零派生。
 * 班次名/主色只按 shiftTemplateId 反查 templates（ADR-0001），缺失显示「自定」——禁止按时间推断。
 * 未排班日（REST）有 defaultShift 时画灰色虚框提示门店默认班（仅展示不入库）；today 高亮今天行。
 * ponytail: 仅排班两页使用；出现第三种周视图用法再评估泛化。
 */
import { computed } from 'vue'
import DdIcon from '../dd-icon/dd-icon.vue'
import {
  AXIS_LABELS,
  AXIS_TICKS,
  axisMainStyle,
  axisTailStyle,
  crossesDay,
  dayTimeRanges,
  defaultHintOf,
  defaultMainStyle,
  defaultShiftText,
  defaultTailStyle,
  shiftAxis,
  shiftName,
  shiftTime,
  toneOf,
  weekdayLabel,
  type WeekDay,
  type WeekDefaultShift,
  type WeekTemplate,
  type WeekTimeRange,
} from './week-grid'

interface Props {
  days: WeekDay[]
  /** 班次模板（班次名 / 主色的唯一来源） */
  templates?: WeekTemplate[]
  /** 门店默认上下班（分钟口径）：未排班日画灰色虚框提示 */
  defaultShift?: WeekDefaultShift | null
  /** 今日（YYYY-MM-DD）：今天行高亮 */
  today?: string
}
const props = withDefaults(defineProps<Props>(), {
  templates: () => [],
  defaultShift: null,
  today: '',
})

const emit = defineEmits<{
  (e: 'day-tap', day: WeekDay, timeRanges: WeekTimeRange[]): void
}>()

const defaultHint = computed(() => defaultHintOf(props.defaultShift))
const defaultAxis = computed(() => (defaultHint.value ? shiftAxis(defaultHint.value) : null))

function onDayTap(day: WeekDay): void {
  emit('day-tap', day, dayTimeRanges(day))
}
</script>

<style lang="scss" scoped>
@import '../../scss/variables';
@import '../../scss/mixins';

.dd-week-grid {
  display: flex;
  flex-direction: column;
  border-radius: 12rpx;
  overflow: hidden;
  border: 1rpx solid var(--dd-border-default, #{$dd-border-default});
  background: var(--dd-surface-container, #{$dd-surface-container});
}

.dd-week-grid__row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
  min-height: $dd-space-7;
  padding: $dd-space-2 20rpx;
  box-sizing: border-box;
  border-bottom: 1rpx solid var(--dd-border-strong, #{$dd-border-strong});

  &:last-child {
    border-bottom: 0;
  }
  &--pressed {
    background: var(--dd-interactive-hover, #{$dd-interactive-hover});
  }
  /* 今天行：左侧金色竖条做扫读锚点，不整行铺金底 */
  &--today {
    box-shadow: inset 4rpx 0 0 var(--dd-primary, #{$dd-primary});
  }
  /* 休息日降权，但保留「休息」文字（颜色不作为唯一信息手段） */
  &--rest {
    opacity: 0.72;
  }
}

.dd-week-grid__date {
  display: flex;
  flex-direction: column;
  width: 60rpx;
  flex-shrink: 0;
  gap: 2rpx;
}

.dd-week-grid__weekday {
  font-size: $dd-font-size-caption;
  font-weight: 600;
  color: var(--dd-text-primary, #{$dd-text-primary});
}

.dd-week-grid__mday {
  font-size: $dd-font-size-overline;
  color: var(--dd-text-tertiary, #{$dd-text-tertiary});
  &--today {
    color: var(--dd-primary, #{$dd-primary});
    font-weight: 600;
  }
}

.dd-week-grid__body {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
}

.dd-week-grid__rest {
  font-size: $dd-font-size-caption;
  color: var(--dd-text-tertiary, #{$dd-text-tertiary});
}

/* 一行 24h 时间轴：不画整条轨道，只用底部基准线 + 短刻度当标尺，
   班次块直接落在行的底色上，颜色更突出；跨天次段半透明 */
.dd-week-grid__axis {
  position: relative;
  height: 56rpx;
  border-bottom: 1rpx solid var(--dd-border-subtle, #{$dd-border-subtle});
  overflow: hidden;
}

.dd-week-grid__tick {
  position: absolute;
  bottom: 0;
  width: 1rpx;
  height: 12rpx;
  background: var(--dd-interactive-press, #{$dd-interactive-press});
}

.dd-week-grid__block {
  position: absolute;
  top: 0;
  bottom: 14rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 6rpx;
  border-radius: $dd-radius-md;
  overflow: hidden;
  box-sizing: border-box;
  box-shadow: var(--dd-shadow-1, #{$dd-shadow-1});

  &--tail {
    opacity: 0.4;
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }
  /* 跨天班次：24:00 这一侧不封口，与次日 0 点的次段在视觉上连成一条 */
  &--open {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }
  /* 班次名承载信息，颜色只做辅助扫读（窄班次省略文字，完整信息在详情弹层） */
  &--early {
    background: rgba($dd-primary-400, 0.34);
    color: var(--dd-primary-300, #{$dd-primary-300});
  }
  &--mid {
    background: rgba($dd-accent-400, 0.42);
    color: var(--dd-accent-300, #{$dd-accent-300});
  }
  &--late {
    background: rgba($dd-success-400, 0.34);
    color: var(--dd-success-400, #{$dd-success-400});
  }
  &--other {
    background: var(--dd-interactive-press, #{$dd-interactive-press});
    color: var(--dd-text-primary, #{$dd-text-primary});
  }
  /* 未排班日：门店默认班只做灰色虚框提示（与管理端空单元格一致，不是真实排班） */
  &--default {
    background: var(--dd-border-subtle, #{$dd-border-subtle});
    border: 1rpx dashed var(--dd-text-glow, #{$dd-text-glow});
    color: var(--dd-text-tertiary, #{$dd-text-tertiary});
    box-shadow: none;
  }
}

.dd-week-grid__name {
  font-size: $dd-font-size-caption;
  font-weight: 600;
  line-height: $dd-line-height-caption;
  white-space: nowrap;
}

.dd-week-grid__labels {
  position: relative;
  height: 30rpx;
  margin-top: 2rpx;
}

.dd-week-grid__label {
  position: absolute;
  top: 0;
  font-size: 22rpx;
  line-height: 30rpx;
  color: var(--dd-text-tertiary, #{$dd-text-tertiary});
  transform: translateX(-50%);
  &--start {
    transform: none;
  }
  &--end {
    transform: translateX(-100%);
  }
}

.dd-week-grid__arrow {
  display: flex;
  flex-shrink: 0;
  color: var(--dd-text-tertiary, #{$dd-text-tertiary});
}
</style>
