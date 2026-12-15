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
  shiftColor,
  shiftName,
  shiftTime,
  textColorOn,
  toMin,
  toneOf,
  weekdayLabel,
  type WeekShift,
  type WeekTemplate,
} from '../components/dd-week-grid/week-grid'

/**
 * dd-week-grid 24h 时间轴自检（assert 风格，无框架依赖）：
 * 1. 时分换算 / 色调分档
 * 2. shiftAxis 的 left/width/tail（含跨天、endDayOffset 已给/未给、缺下班时间）
 * 3. 模板反查（班次名/主色）与文本色亮度
 * 4. 默认班（分钟口径）换算
 */

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(`FAIL: ${msg}`)
  console.log(`ok: ${msg}`)
}

const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9

// 1) toMin / toneOf
assert(toMin('00:00') === 0 && toMin('08:30') === 510 && toMin('23:59') === 1439, 'toMin 换算')
assert(toneOf('08:00') === 'early' && toneOf('12:00') === 'mid' && toneOf('17:00') === 'late', 'toneOf 三档边界')
assert(toneOf('REST') === 'rest', 'REST 单独一档')

// 2) shiftAxis
const normal = shiftAxis({ startTime: '09:00', endTime: '18:00' })
assert(!!normal && near(normal.left, 37.5) && near(normal.width, 37.5) && normal.tail === 0, '白班 09:00-18:00 轴布局')
const cross = shiftAxis({ startTime: '18:00', endTime: '02:00', endDayOffset: 1 })
assert(
  !!cross && near(cross.left, 75) && near(cross.width, 25) && near(cross.tail, 120 / 14.4),
  '跨天班次：主轴到 24:00，次日段进 tail',
)
const autoCross = shiftAxis({ startTime: '22:00', endTime: '02:00' })
assert(
  !!autoCross && near(autoCross.left, 1320 / 14.4) && near(autoCross.width, 120 / 14.4) && near(autoCross.tail, 120 / 14.4),
  '未给 endDayOffset 但下班早于上班 → 自动按跨天展开',
)
assert(shiftAxis({ startTime: 'REST' }) === null && shiftAxis({ startTime: '09:00' }) === null, 'REST / 缺下班时间 → null')
assert(crossesDay({ startTime: '18:00', endTime: '02:00', endDayOffset: 1 }), 'crossesDay 跨天为 true')
assert(!crossesDay({ startTime: '09:00', endTime: '18:00' }), 'crossesDay 普通班为 false')

// 3) 模板反查 / 文本色
const templates: WeekTemplate[] = [
  { id: 't1', name: '早班', color: '#f5a623' },
  { id: 't2', name: '晚班', color: null },
]
const s: WeekShift = { startTime: '09:00', endTime: '18:00', shiftTemplateId: 't1' }
assert(shiftName(s, templates) === '早班', '班次名按 shiftTemplateId 反查')
assert(shiftName({ startTime: '09:00', endTime: '18:00' }, templates) === '自定', '无模板 → 自定')
assert(shiftName({ startTime: 'REST' }, templates) === '休息', 'REST → 休息')
assert(shiftColor(s, templates) === '#f5a623', '班次主色按模板取')
assert(shiftColor({ startTime: '09:00', endTime: '18:00', shiftTemplateId: 't2' }, templates) === null, '未配色 → null')
assert(shiftTime({ startTime: '18:00', endTime: '02:00', endDayOffset: 1 }) === '18:00 ~ 次日02:00', 'shiftTime 跨天补次日')
const twoRanges = dayTimeRanges({
  date: '2026-11-25',
  dayType: 'SHIFT',
  shifts: [
    { startTime: '09:00', endTime: '18:00' },
    { startTime: '18:00', endTime: '02:00', endDayOffset: 1 },
  ],
})
assert(
  twoRanges.length === 2 &&
    twoRanges[0].startTime === '09:00' &&
    twoRanges[0].endTime === '18:00' &&
    twoRanges[0].endDayOffset === 0 &&
    twoRanges[1].endTime === '02:00' &&
    twoRanges[1].endDayOffset === 1,
  'dayTimeRanges 取当日各段起止 + 跨天偏移',
)
assert(dayTimeRanges({ date: '2026-11-24', dayType: 'REST', shifts: [] }).length === 0, 'dayTimeRanges REST → 空数组')
assert(
  dayTimeRanges({ date: '2026-11-26', dayType: 'SHIFT', shifts: [{ startTime: '09:00' }] })[0].endTime === null,
  'dayTimeRanges 缺 endTime → null',
)
assert(textColorOn('#ffffff') === '#111827' && textColorOn('#000000') === '#ffffff', 'textColorOn 按亮度二选一')
assert(textColorOn(null) === '#ffffff' && textColorOn('oops') === '#ffffff', 'textColorOn 非法值兜底白')

const mainStyle = axisMainStyle(s, templates)
assert(mainStyle.includes('left:37.50%') && mainStyle.includes('width:37.50%'), 'axisMainStyle 用 shiftAxis 数值')
assert(mainStyle.includes('background-color:#f5a623'), 'axisMainStyle 铺模板主色')
assert(axisTailStyle(s, templates) === 'display:none', '不跨天 → 次段 display:none')
const tailStyle = axisTailStyle({ startTime: '18:00', endTime: '02:00', endDayOffset: 1 }, templates)
assert(tailStyle.includes('width:8.33%'), '跨天次段宽度 = tail')

// 4) 默认班（分钟口径）
const hint = defaultHintOf({ startMinuteOfDay: 540, endMinuteOfWeek: 1080 })
assert(!!hint && hint.startTime === '09:00' && hint.endTime === '18:00' && hint.endDayOffset === 0, 'defaultHintOf 同日')
const dCross = defaultHintOf({ startMinuteOfDay: 1320, endMinuteOfWeek: 1560 })
assert(!!dCross && dCross.startTime === '22:00' && dCross.endTime === '02:00' && dCross.endDayOffset === 1, 'defaultHintOf 跨天')
assert(defaultShiftText(dCross) === '22:00 ~ 次日02:00', '默认班文案')
const dAxis = dCross ? shiftAxis(dCross) : null
assert(!!dAxis && defaultTailStyle(dAxis).includes('width:8.33%'), '默认班跨天次段')
assert(defaultMainStyle(dAxis).includes('border-right:0'), '默认班跨天主轴右端不封口')
assert(defaultHintOf(null) === null, '无 defaultShift → null')

// 刻度
assert(AXIS_TICKS.length === 11 && near(AXIS_TICKS[0], 100 / 12) && near(AXIS_TICKS[10], 1100 / 12), 'AXIS_TICKS 11 条')
assert(AXIS_LABELS.join() === '0,6,12,18,24', 'AXIS_LABELS 0/6/12/18/24')

// 星期取 UTC
assert(weekdayLabel('2026-11-23') === '周一' && weekdayLabel('2026-11-29') === '周日', 'weekdayLabel 用 UTC 取星期')

console.log('week-grid-selfcheck passed')
