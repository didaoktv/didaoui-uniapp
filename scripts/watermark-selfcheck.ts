// 自检：水印瓦片网格 buildWatermarkTiles（dd-watermark 纯逻辑）
// 运行：npx tsc scripts/watermark-selfcheck.ts --module commonjs --target es2020 --lib "es2020,dom" --outDir .check --skipLibCheck ; node .check/watermark-selfcheck.js
import { buildWatermarkTiles } from '../components/dd-watermark/watermark'

declare const process: any

let pass = 0
function ok(cond: boolean, msg: string) {
  if (!cond) {
    console.error('✗ ' + msg)
    process.exit(1)
  }
  pass++
}

// 1) 非正参数 → 空数组（避免除零）
ok(buildWatermarkTiles(0, 800, 180, 140).length === 0, '宽度 0 应返回空')
ok(buildWatermarkTiles(400, 800, 0, 140).length === 0, 'gapX 0 应返回空')
ok(buildWatermarkTiles(400, 800, 180, -1).length === 0, 'gapY 负数应返回空')

// 2) 常规网格数量 = (ceil(w/gapX)+1) × (ceil(h/gapY)+1)
const tiles = buildWatermarkTiles(400, 800, 180, 140)
const cols = Math.ceil(400 / 180) + 1 // 4
const rows = Math.ceil(800 / 140) + 1 // 7
ok(tiles.length === cols * rows, `瓦片数应为 ${cols * rows}，实得 ${tiles.length}`)

// 3) 覆盖性：最右/最下瓦片 left/top 应 ≥ 视口宽/高（保证铺满到边缘）
const maxLeft = Math.max(...tiles.map(t => t.left))
const maxTop = Math.max(...tiles.map(t => t.top))
ok(maxLeft >= 400, `最右瓦片 left=${maxLeft} 应 ≥ 400`)
ok(maxTop >= 800, `最下瓦片 top=${maxTop} 应 ≥ 800`)

// 4) 首瓦片在原点
ok(tiles[0].left === 0 && tiles[0].top === 0, '首瓦片应在 (0,0)')

console.log(`OK: watermark 瓦片 ${pass} 项断言通过`)
