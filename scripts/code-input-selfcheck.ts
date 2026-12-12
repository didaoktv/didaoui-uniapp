import { sanitizeCode } from '../components/dd-code-input/code-input'

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error('[code-input-selfcheck] ' + msg)
}

assert(sanitizeCode('123456', 6) === '123456', '纯数字保留')
assert(sanitizeCode('12a3b4', 6) === '1234', '过滤非数字')
assert(sanitizeCode('12345678', 6) === '123456', '截断到 length')
assert(sanitizeCode(null, 4) === '', 'null → 空串')
assert(sanitizeCode(undefined, 4) === '', 'undefined → 空串')
assert(sanitizeCode(' 12 34 ', 4) === '1234', '空格过滤后截断')
assert(sanitizeCode('1234', 0) === '', 'length=0 → 空串')

console.log('code-input-selfcheck passed')
