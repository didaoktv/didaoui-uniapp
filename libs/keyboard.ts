/**
 * keyboard.ts —— 软键盘遮挡纯逻辑收口（不依赖 uni/DOM，可独立自检）。
 * dd-keyboard-avoid 只负责采集键盘高度（小程序/App 走 uni.onKeyboardHeightChange，
 * H5 走 visualViewport），位移量统一按本函数计算。
 */

/**
 * 计算键盘弹起时容器底部需要的 padding（px）。
 * @param keyboardHeightPx 键盘高度（px）
 * @param offsetPx 额外上移量（px，由组件把 rpx offset 换算后传入）
 * @returns 键盘收起（高度 <= 0）时返回 0，否则返回非负的 高度 + 偏移
 */
export function getKeyboardPadding(keyboardHeightPx: number, offsetPx = 0): number {
  const h = Number.isFinite(keyboardHeightPx) ? keyboardHeightPx : 0
  const o = Number.isFinite(offsetPx) ? offsetPx : 0
  const total = h + o
  return h > 0 && total > 0 ? total : 0
}
