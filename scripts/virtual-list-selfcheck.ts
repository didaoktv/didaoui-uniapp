import { buildOffsets, findStartIndex, findEndIndex } from '../components/dd-virtual-list/virtual-list'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error('[virtual-list-selfcheck] ' + msg)
}
function eq(a: number[], b: number[], msg: string) {
  assert(a.length === b.length && a.every((v, i) => v === b[i]), msg)
}

// heights: [10,20,30] → offsets [0,10,30,60]
const offsets = buildOffsets([10, 20, 30])
eq(offsets, [0, 10, 30, 60], '前缀和 offsets')
eq(buildOffsets([]), [0], '空列表 offsets=[0]')

assert(findStartIndex(offsets, 0) === 0, 'scrollTop=0 → 0')
assert(findStartIndex(offsets, 15) === 1, 'scrollTop=15 → 1')
assert(findStartIndex(offsets, 59) === 2, 'scrollTop=59 → 2')
assert(findStartIndex(offsets, 999) === 2, 'scrollTop 超出 → 末项')

assert(findEndIndex(offsets, 0, 60) === 3, '满屏覆盖 → end=3')
assert(findEndIndex(offsets, 1, 25) === 3, 'start=1 vh=25 → end=3')
assert(findEndIndex(offsets, 2, 100) === 3, '末行 → end=3（哨兵边界）')

console.log('virtual-list-selfcheck passed')
