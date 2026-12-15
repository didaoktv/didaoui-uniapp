/**
 * dd-week-grid 纯逻辑：行内 24h 时间轴（与管理端「班次模板」迷你轴同口径）。
 * 抽出来供 scripts/week-grid-selfcheck.ts 直接断言，组件里不再散落算术。
 * 班次名只按 shiftTemplateId 反查模板（ADR-0001），不得按时间推断。
 */

export interface WeekShift {
  id?: string
  startTime: string
  endTime?: string | null
  endDayOffset?: number
  shiftTemplateId?: string | null
}

export interface WeekDay {
  date: string
  dayType: 'SHIFT' | 'REST'
  shifts: WeekShift[]
}

/** day-tap 回传的当日时间段（取自 shifts，只留起止与跨天偏移） */
export interface WeekTimeRange {
  startTime: string
  endTime: string | null
  endDayOffset: number
}

export interface WeekTemplate {
  id: string
  name: string
  color?: string | null
}

export interface WeekDefaultShift {
  startMinuteOfDay: number
  endMinuteOfWeek: number
}

export interface ShiftTimeLike {
  startTime: string
  endTime?: string | null
  endDayOffset?: number
}

export interface ShiftAxis {
  /** 主轴起点（0–100） */
  left: number
  /** 主轴宽度（0–100） */
  width: number
  /** 跨天次段宽度（0–100），0 = 不跨天 */
  tail: number
}

/** 24h 轴刻度：每 2h 一条。只画内部刻度，首尾（0%/100%）不画竖线，避免和轨道边缘重叠 */
export const AXIS_TICKS: number[] = Array.from({ length: 11 }, (_, i) => ((i + 1) / 12) * 100)
export const AXIS_LABELS: number[] = [0, 6, 12, 18, 24]

/** HH:mm → 当日分钟数 */
export function toMin(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

/** 班次色调：早（<12 点）/ 中（<17 点）/ 晚（>=17 点）；休息单独一档 */
export function toneOf(startTime: string): 'rest' | 'early' | 'mid' | 'late' {
  if (startTime === 'REST') return 'rest'
  const h = toMin(startTime) / 60
  if (h < 12) return 'early'
  if (h < 17) return 'mid'
  return 'late'
}

/**
 * 实心色块上的可读文字色：按 WCAG 相对亮度二选一（深灰 / 白）。
 * 临界点取 0.2——深灰(#111827)与白的等效分界约 0.195，预置色板里只有深靛蓝/紫用白字。
 * 非法/缺省 hex 兜底白字（深色主题下最稳）。
 */
export function textColorOn(hex: string | null | undefined): string {
  if (!hex) return '#ffffff'
  const h = hex.replace('#', '')
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#ffffff'
  const toLin = (c: number): number => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  const lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b)
  return lum > 0.2 ? '#111827' : '#ffffff'
}

/**
 * 班次在 24h 轴上的布局：起点 00:00 = 0，终点按 endDayOffset 展开（>1440 = 次日）。
 * REST / 缺下班时间返回 null。
 */
export function shiftAxis(s: ShiftTimeLike): ShiftAxis | null {
  if (s.startTime === 'REST' || !s.endTime) return null
  const start = toMin(s.startTime)
  const endRaw = toMin(s.endTime) + (s.endDayOffset ?? 0) * 1440
  const end = endRaw <= start ? endRaw + 1440 : endRaw
  return {
    left: start / 14.4,
    width: (Math.min(end, 1440) - start) / 14.4,
    tail: end > 1440 ? (end - 1440) / 14.4 : 0,
  }
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']
/** 用 UTC 取星期，避开本地时区把日期挪到前一天 */
export function weekdayLabel(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00.000Z`)
  return `周${WEEKDAYS[d.getUTCDay()]}`
}

/** 班次色：按 shiftTemplateId 反查模板 color（与管理端同源）；无模板/未配色 = null（回落 tone 配色） */
export function shiftColor(s: WeekShift, templates: WeekTemplate[]): string | null {
  if (s.startTime === 'REST' || !s.shiftTemplateId) return null
  return templates.find((t) => t.id === s.shiftTemplateId)?.color ?? null
}

/** 班次名：模板 id 反查（与管理端同规则）；无模板 = 自定 */
export function shiftName(s: WeekShift, templates: WeekTemplate[]): string {
  if (s.startTime === 'REST') return '休息'
  const tpl = s.shiftTemplateId ? templates.find((t) => t.id === s.shiftTemplateId) : undefined
  return tpl?.name ?? '自定'
}

/** 班次时间文案（跨天补「次日」） */
export function shiftTime(s: WeekShift): string {
  if (s.startTime === 'REST') return '休息'
  const end = s.endTime ? `${s.endDayOffset ? '次日' : ''}${s.endTime}` : '—'
  return `${s.startTime} ~ ${end}`
}

/** day-tap 回传的时间段数组：当日各段起止（跨天带 endDayOffset；REST 日为空数组） */
export function dayTimeRanges(day: WeekDay): WeekTimeRange[] {
  return day.shifts.map((s) => ({
    startTime: s.startTime,
    endTime: s.endTime ?? null,
    endDayOffset: s.endDayOffset ?? 0,
  }))
}

/** 当日主轴色块：跨天部分只画到 24:00；有模板色则实心铺色，无则用 tone 类兜底 */
export function axisMainStyle(s: WeekShift, templates: WeekTemplate[]): string {
  const a = shiftAxis(s)
  if (!a) return 'display:none'
  const c = shiftColor(s, templates)
  const paint = c ? `;background-color:${c};color:${textColorOn(c)}` : ''
  return `left:${a.left.toFixed(2)}%;width:${a.width.toFixed(2)}%${paint}`
}

/** 跨天次段：次日 0 点到下班时刻，画在轴最左侧（半透明，与管理端一致） */
export function axisTailStyle(s: WeekShift, templates: WeekTemplate[]): string {
  const a = shiftAxis(s)
  if (!a || a.tail <= 0) return 'display:none'
  const c = shiftColor(s, templates)
  return `left:0%;width:${a.tail.toFixed(2)}%${c ? `;background-color:${c}` : ''}`
}

/** 是否跨天（次日有次段） */
export function crossesDay(s: WeekShift): boolean {
  return (shiftAxis(s)?.tail ?? 0) > 0
}

export function minToHhmm(min: number): string {
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${p(Math.floor((min % 1440) / 60))}:${p(min % 60)}`
}

/** 门店默认班转成与真实班次同样的时间形状，复用 shiftAxis 换算 */
export function defaultHintOf(d: WeekDefaultShift | null): ShiftTimeLike | null {
  if (!d) return null
  return {
    startTime: minToHhmm(d.startMinuteOfDay),
    endTime: minToHhmm(d.endMinuteOfWeek),
    endDayOffset: d.endMinuteOfWeek >= 1440 ? 1 : 0,
  }
}

/** 默认班文案：起止（跨天补「次日」） */
export function defaultShiftText(h: ShiftTimeLike | null): string {
  if (!h || !h.endTime) return ''
  return `${h.startTime} ~ ${h.endDayOffset ? '次日' : ''}${h.endTime}`
}

export function defaultMainStyle(a: ShiftAxis | null): string {
  if (!a) return 'display:none'
  // 跨日时主轴右端与次段左端是同一处连接，不画虚线
  const join = a.tail > 0 ? ';border-right:0' : ''
  return `left:${a.left.toFixed(2)}%;width:${a.width.toFixed(2)}%${join}`
}

export function defaultTailStyle(a: ShiftAxis | null): string {
  return a && a.tail > 0 ? `left:0%;width:${a.tail.toFixed(2)}%;border-left:0` : 'display:none'
}
