/**
 * dd-area 省市区三级联动节点类型（与 dd-cascader 的 CascaderOption 同构）。
 * 使用方自行提供省/市/区数据树，组件库不内置全量行政区划字典（避免包体膨胀）。
 */
export interface AreaNode {
  /** 展示文案（配合 labelKey 可映射其他字段） */
  label?: string
  /** 选中值（配合 valueKey 可映射其他字段） */
  value?: string | number
  /** 子级（市 / 区） */
  children?: AreaNode[]
  [key: string]: any
}
