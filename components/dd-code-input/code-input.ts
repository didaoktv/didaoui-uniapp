/**
 * 过滤非数字字符并截断到指定长度，返回可用于分格验证码的纯数字串。
 * 抽成纯函数便于自检（见 scripts/code-input-selfcheck.ts）。
 */
export function sanitizeCode(input: unknown, length: number): string {
  const digits = String(input ?? '').replace(/\D/g, '')
  return digits.slice(0, Math.max(0, length))
}
