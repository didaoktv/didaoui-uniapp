<template>
  <!-- ponytail: 省市区三级联动 = dd-cascader 的预设封装，复用其级联/逐级逻辑，勿重写列选择。
       不内置全量行政区划字典（包体膨胀），数据由使用方通过 data 传入 AreaNode[] 树。
       升级路径：如需「省|市|区同屏三滚轮」而非逐级点选，再单独实现 picker-view 三列底座。 -->
  <dd-cascader
    v-model:show="innerShow"
    v-model="innerValue"
    :data="data"
    :value-key="valueKey"
    :label-key="labelKey"
    :children-key="childrenKey"
    :header-direction="headerDirection"
    :options-cols="optionsCols"
    :auto-close="autoClose"
    :mask-close-able="maskCloseAble"
    :closeable="closeable"
    @confirm="onConfirm"
    @change="onChange"
    @cancel="onCancel"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DdCascader from '../dd-cascader/dd-cascader.vue'
import type { AreaNode } from './area'

interface Props {
  /** 双向绑定控制弹出/收起 */
  show?: boolean
  /** 已选省/市/区 value 数组 */
  modelValue?: Array<string | number>
  /** 省市区数据树 */
  data?: AreaNode[]
  valueKey?: string
  labelKey?: string
  childrenKey?: string
  /** 选中项展示方向 */
  headerDirection?: 'row' | 'column'
  /** 选项区列数 1 / 2 */
  optionsCols?: number
  /** 选到区（叶子）后自动确认关闭 */
  autoClose?: boolean
  maskCloseAble?: boolean
  closeable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  show: false,
  modelValue: () => [],
  data: () => [],
  valueKey: 'value',
  labelKey: 'label',
  childrenKey: 'children',
  headerDirection: 'row',
  optionsCols: 2,
  autoClose: true,
  maskCloseAble: true,
  closeable: true,
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: Array<string | number>): void
  (e: 'update:show', val: boolean): void
  (e: 'confirm', val: Array<string | number>): void
  (e: 'change', val: Array<string | number>): void
  (e: 'cancel'): void
}>()

const innerShow = computed({
  get: () => props.show,
  set: (v: boolean) => emit('update:show', v),
})
const innerValue = computed({
  get: () => props.modelValue,
  set: (v: Array<string | number>) => emit('update:modelValue', v),
})

function onConfirm(val: Array<string | number>) {
  emit('confirm', val)
}
function onChange(val: Array<string | number>) {
  emit('change', val)
}
function onCancel() {
  emit('cancel')
}
</script>
