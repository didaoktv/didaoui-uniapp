/**
 * host.ts —— 宿主环境数值统一收口（状态栏 / 安全区 / 胶囊 / 导航整高）。
 * 导航族组件（dd-navbar / dd-status-bar / dd-navbar-capsule / dd-placeholder / dd-safe-area）
 * 一律消费这里的结果，避免各自反复 uni.getWindowInfo() 重算。
 * 跨端只走 uni.* 与条件编译（getMenuButtonBoundingClientRect 内部已做 #ifdef MP-WEIXIN）。
 */
import { getStatusBarHeight, getMenuButtonBoundingClientRect } from './utils'

/** 安全区（px） */
export interface SafeArea {
  top: number
  bottom: number
}

/** 胶囊与导航内容行信息（px） */
export interface CapsuleInfo {
  width: number
  height: number
  top: number
  right: number
  /** 导航内容行高度（使原生胶囊垂直居中） */
  navBarHeight: number
  /** 右侧需给原生胶囊预留的总宽度（胶囊宽 + 屏宽 - 胶囊右边） */
  reserveRight: number
  /** 当前端是否存在原生胶囊（微信小程序为 true） */
  hasNative: boolean
}

function getWindowInfo(): any {
  try {
    return (uni as any).getWindowInfo
      ? (uni as any).getWindowInfo()
      : (uni as any).getSystemInfoSync()
  } catch {
    return null
  }
}

/**
 * 安全区（px）。top 优先 safeAreaInsets.top，回退 statusBarHeight
 * —— 微信小程序 WebView 端 env(safe-area-inset-top) 常为 0，只能走 JS 兜底。
 */
export function getSafeArea(): SafeArea {
  const info = getWindowInfo()
  return {
    top: info?.safeAreaInsets?.top || info?.statusBarHeight || 0,
    bottom: info?.safeAreaInsets?.bottom || 0,
  }
}

/**
 * 胶囊信息（px）。微信小程序读真实 rect；其余端按 87×32、内容行 44、右侧预留 96 兜底。
 * ponytail: 非微信端 87×32 / 96 是降级常量，天花板是各机型不精确；升级路径=端能力补齐后改真实 rect。
 */
export function getCapsuleInfo(): CapsuleInfo {
  const rect: any = getMenuButtonBoundingClientRect()
  if (rect && rect.width) {
    const sbh = getStatusBarHeight()
    const winW = getWindowInfo()?.windowWidth || 375
    return {
      width: rect.width,
      height: rect.height,
      top: rect.top,
      right: rect.right,
      navBarHeight: (rect.top - sbh) * 2 + rect.height,
      reserveRight: rect.width + (winW - rect.right),
      hasNative: true,
    }
  }
  return {
    width: 87,
    height: 32,
    top: 0,
    right: 0,
    navBarHeight: 44,
    reserveRight: 96,
    hasNative: false,
  }
}

/** 导航栏整高（状态栏 + 内容行），供占位块与页面骨架让位 */
export function getNavBarHeight(): number {
  return getStatusBarHeight() + getCapsuleInfo().navBarHeight
}

// 软键盘避让位移量（纯逻辑抽到 keyboard.ts，便于脱离 uni 类型独立自检）
export { getKeyboardPadding } from './keyboard'
