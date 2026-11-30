import { ScatterChart } from 'echarts/charts'
import * as echarts from 'echarts'

export default defineNuxtPlugin(() => {
  echarts.use([ScatterChart])
})
