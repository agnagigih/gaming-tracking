<script setup lang="ts">
import { init, use, type EChartsType } from 'echarts/core'
import { BarChart, PieChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

use([BarChart, PieChart, GridComponent, LegendComponent, TooltipComponent, CanvasRenderer])

const props = defineProps<{ option: Record<string, any>; height?: string }>()
const el = useTemplateRef<HTMLDivElement>('chartEl')
let chart: EChartsType | undefined
let ro: ResizeObserver | undefined

onMounted(async () => {
  await nextTick()
  if (!el.value) return // ponytail: bail instead of letting echarts throw "invalid dom"
  chart = init(el.value)
  chart.setOption(props.option)
  ro = new ResizeObserver(() => chart?.resize())
  ro.observe(el.value)
})
watch(() => props.option, o => chart?.setOption(o, true), { deep: true })
onBeforeUnmount(() => {
  ro?.disconnect()
  chart?.dispose()
})
</script>

<template>
  <div ref="chartEl" :style="{ height: height ?? '260px', width: '100%' }" />
</template>
