// 支付渠道类型（dd-pay-sheet 配套，从包根导出）
export interface PayChannel {
  /** 渠道唯一标识，confirm 事件回传 */
  value: string | number
  /** 渠道显示名（如「微信支付」） */
  label: string
  /** 渠道图标（dd-icon name） */
  icon?: string
}
