// 排版规范自检（可运行校验）—— 抖音规范落地守卫
// 用法：npx tsc scripts/typography-selfcheck.ts --module commonjs --target es2020 --lib "es2020,dom" --outDir .check --skipLibCheck
//       然后 node .check/typography-selfcheck.js
// 断言：
//  1) 字体族：display/heading/body = 系统字体栈（含 -apple-system，不含 Playfair / Noto 品牌字体）；
//     mono = 真等宽栈（含 ui-monospace 与 monospace）
//  2) 字重仅 400 / 500 / 600 三档（去掉 700/800/900 伪加粗）
//  3) 行高为固定 rpx，且换算 px 后为 4px 栅格倍数（rpx 值 % 8 === 0）
//  4) dd-text 默认字号 = 14（body 档，剔除离群的 15）
//  5) 金额/数字组件启用 tabular-nums（等宽数字，滚动对齐不跳动）
//  6) 根节点 theme.scss（:root 与 page）统一声明系统字体
//  7) 排版 mixin dd-text-style 可编译且产出正确档位
// ponytail: 用 require shim 免引 @types/node；__dirname 仅 CommonJS 输出下有效
declare function require(id: string): any
declare const __dirname: string
declare const console: { log(...args: any[]): void; error(...args: any[]): void }

const fs: any = require('fs')
const path: any = require('path')
const sass: any = require('sass')

const ROOT = path.resolve(__dirname, '..')

let failed = 0
let checked = 0
function assert(cond: boolean, msg: string): void {
  checked++
  if (!cond) {
    failed++
    console.error('FAIL: ' + msg)
  }
}

const varSrc: string = fs.readFileSync(path.join(ROOT, 'scss/_variables.scss'), 'utf8')

function rawVal(name: string): string | null {
  const m = varSrc.match(new RegExp('\\$dd-' + name + '\\s*:\\s*(.+?)\\s*!default\\s*;'))
  return m ? m[1].trim() : null
}

// ---------- 1) 字体族 = 系统字体栈 ----------
for (const fam of ['font-display', 'font-heading', 'font-body']) {
  const v = rawVal(fam) || ''
  assert(v.includes('-apple-system'), `$dd-${fam} 应为系统字体栈（含 -apple-system），实际: ${v}`)
  assert(v.includes('PingFang SC'), `$dd-${fam} 应含 PingFang SC，实际: ${v}`)
  assert(!/Playfair|Noto Sans/i.test(v), `$dd-${fam} 不应内联品牌字体（Playfair/Noto），实际: ${v}`)
}
const mono = rawVal('font-mono') || ''
assert(/ui-monospace/.test(mono) && /monospace/.test(mono), `$dd-font-mono 应为真等宽栈，实际: ${mono}`)
assert(!/Noto Sans/i.test(mono), `$dd-font-mono 不应误用非等宽字体，实际: ${mono}`)

// ---------- 2) 字重仅 400 / 500 / 600 ----------
const weightRe = /\$dd-font-weight-([a-z0-9-]+)\s*:\s*(\d+)\s*!default/g
let wm: RegExpExecArray | null
let weightCount = 0
while ((wm = weightRe.exec(varSrc)) !== null) {
  weightCount++
  assert(['400', '500', '600'].includes(wm[2]), `$dd-font-weight-${wm[1]} 只允许 400/500/600，实际 ${wm[2]}`)
}
assert(weightCount >= 10, `字重声明数异常（${weightCount}），扫描可能失效`)

// ---------- 3) 行高为固定 rpx 且对齐 4px 栅格 ----------
const lhRe = /\$dd-line-height-([a-z0-9-]+)\s*:\s*(\d+)rpx\s*!default/g
let lm: RegExpExecArray | null
let lhCount = 0
while ((lm = lhRe.exec(varSrc)) !== null) {
  lhCount++
  const rpx = Number(lm[2])
  assert(rpx % 8 === 0, `$dd-line-height-${lm[1]} 必须对齐 4px 栅格（8rpx 倍数），实际 ${rpx}rpx`)
}
// 不允许残留无单位倍数（1.1 / 1.6 之类）
assert(!/\$dd-line-height-[a-z0-9-]+\s*:\s*\d*\.\d+\s*!default/.test(varSrc), '行高仍残留无单位倍数')
assert(lhCount >= 10, `行高声明数异常（${lhCount}），扫描可能失效`)

// ---------- 4) dd-text 默认字号 = 14 ----------
const textSrc: string = fs.readFileSync(path.join(ROOT, 'components/dd-text/dd-text.vue'), 'utf8')
assert(/\bsize:\s*14\b/.test(textSrc), 'dd-text 默认 size 应为 14（body 档）')
assert(!/\bsize:\s*15\b/.test(textSrc), 'dd-text 默认 size 不应残留离群的 15')

// ---------- 5) 金额/数字组件启用 tabular-nums ----------
const MONEY: string[] = [
  'components/dd-price/dd-price.vue',
  'components/dd-bill-detail/dd-bill-detail.vue',
  'components/dd-goods-card/dd-goods-card.vue',
  'components/dd-cart-bar/dd-cart-bar.vue',
  'components/dd-order-list/dd-order-list.vue',
]
for (const rel of MONEY) {
  const file = path.join(ROOT, rel)
  assert(fs.existsSync(file), `金额组件缺失: ${rel}`)
  if (!fs.existsSync(file)) continue
  const src: string = fs.readFileSync(file, 'utf8')
  assert(/tabular-nums/.test(src), `${rel} 未启用 tabular-nums（等宽数字）`)
}

// ---------- 6) 根节点统一系统字体 ----------
const themeSrc: string = fs.readFileSync(path.join(ROOT, 'scss/theme.scss'), 'utf8')
const rootFontDecls = (themeSrc.match(/font-family:\s*\$dd-font-body/g) || []).length
assert(rootFontDecls >= 2, `theme.scss 需在 :root 与 page 各声明一次系统字体，实际 ${rootFontDecls} 处`)

// ---------- 7) 排版 mixin 可编译 ----------
const mixinCss: string = sass.compileString(
  "@import 'scss/variables';\n@import 'scss/mixins';\n.t { @include dd-text-style(h3, heading); }\n.m { @include dd-text-style(mono, mono); }",
  { loadPaths: [ROOT], logger: sass.Logger.silent }
).css
assert(/font-size:\s*36rpx/.test(mixinCss), 'dd-text-style(h3) 字号应为 36rpx')
assert(/line-height:\s*48rpx/.test(mixinCss), 'dd-text-style(h3) 行高应为 48rpx')
assert(/font-weight:\s*600/.test(mixinCss), 'dd-text-style(h3) 字重应为 600')
assert(/-apple-system/.test(mixinCss), 'dd-text-style 未产出系统字体栈')
assert(/ui-monospace/.test(mixinCss) && /font-size:\s*28rpx/.test(mixinCss), 'dd-text-style(mono, mono) 未产出等宽族/28rpx')

if (failed === 0) {
  console.log(`typography self-check: OK (${checked} assertions passed)`)
} else {
  throw new Error(`typography self-check: ${failed} FAILURES`)
}

// 顶层全局名与 scripts/ 其他自检脚本冲突，声明为模块隔离作用域
export {}
