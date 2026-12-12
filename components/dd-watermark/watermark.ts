// dd-watermark 纯逻辑：按视口与间距生成平铺瓦片坐标。
// 抽成独立文件（不依赖 uni/vue），便于 scripts/watermark-selfcheck.ts 无宿主运行自检。
export interface WatermarkTile {
  /** 瓦片左上角 x（px） */
  left: number
  /** 瓦片左上角 y（px） */
  top: number
}

/**
 * 生成覆盖 width×height 区域的瓦片左上角坐标网格。
 * gapX/gapY/width/height 任一非正数时返回空数组（调用方按无效处理，避免除零）。
 */
export function buildWatermarkTiles(
  width: number,
  height: number,
  gapX: number,
  gapY: number
): WatermarkTile[] {
  if (!(width > 0) || !(height > 0) || !(gapX > 0) || !(gapY > 0)) return []
  // ponytail: 多一列/一行保证右/下边缘也铺满（末列 left 会越过右边界，正好补缝）；瓦片数 O(cols×rows)，默认间距下几十个，无需虚拟化
  const cols = Math.ceil(width / gapX) + 1
  const rows = Math.ceil(height / gapY) + 1
  const tiles: WatermarkTile[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tiles.push({ left: c * gapX, top: r * gapY })
    }
  }
  return tiles
}
