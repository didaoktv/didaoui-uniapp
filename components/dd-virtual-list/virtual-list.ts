/**
 * 变高虚拟列表的纯计算逻辑（无 uni/DOM 依赖，便于自检）。
 * heights 为每行实测/估算高度 px 数组；offsets 为其前缀和，长度 n+1，offsets[0]=0。
 */
export function buildOffsets(heights: number[]): number[] {
  const offsets = new Array<number>(heights.length + 1)
  offsets[0] = 0
  for (let i = 0; i < heights.length; i++) offsets[i + 1] = offsets[i] + heights[i]
  return offsets
}

/** 二分查找：scrollTop 命中的首行索引（offsets[i] <= scrollTop 的最大 i，并夹取到 [0, n-1]） */
export function findStartIndex(offsets: number[], scrollTop: number): number {
  let lo = 0
  let hi = offsets.length - 1
  while (lo < hi) {
    const mid = Math.floor((lo + hi + 1) / 2)
    if (offsets[mid] <= scrollTop) lo = mid
    else hi = mid - 1
  }
  // offsets 末尾是总高哨兵（=n），首行索引最大只能是 n-1
  const maxIndex = Math.max(0, offsets.length - 2)
  return Math.min(lo, maxIndex)
}

/** 二分查找：返回可见区间的开区间终点（不含），使 [start, end) 覆盖 viewport 高度 */
export function findEndIndex(offsets: number[], start: number, viewport: number): number {
  const bottom = offsets[start] + viewport
  let lo = start + 1
  let hi = offsets.length - 1
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (offsets[mid] >= bottom) hi = mid
    else lo = mid + 1
  }
  return lo
}
