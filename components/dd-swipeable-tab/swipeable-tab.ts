/** 可滑动标签页的选项对象形态（数组元素仍可传纯字符串） */
export interface SwipeableTabOption {
  label: string
  /** dd-icon 图标名，显示在标签左侧 */
  icon?: string
  /** 徽标：数字 → number 角标；字符串 → text 角标；true → 小红点 */
  badge?: string | number | boolean
  /** 禁用该项：点击与滑动均跳过 */
  disabled?: boolean
}
