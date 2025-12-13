<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import { Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale
} from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale);

interface Props {
  labels: string[];
  cpuData: number[];
  memData: number[];
}

const props = defineProps<Props>();

const chartData = computed(() => ({
  labels: props.labels,
  datasets: [
    {
      label: 'CPU (%)',
      borderColor: '#38bdf8',
      backgroundColor: 'rgba(56, 189, 248, 0.15)',
      data: props.cpuData,
      tension: 0.25
    },
    {
      label: '메모리 (MiB)',
      borderColor: '#a855f7',
      backgroundColor: 'rgba(168, 85, 247, 0.12)',
      data: props.memData,
      tension: 0.25
    }
  ]
}));

const chartOptions = computed(() => ({
  responsive: true,
  plugins: {
    legend: { labels: { color: '#e2e8f0' } },
    title: { display: false }
  },
  scales: {
    x: { ticks: { color: '#94a3b8' }, grid: { color: '#1f2937' } },
    y: { ticks: { color: '#94a3b8' }, grid: { color: '#1f2937' } }
  }
}));

watchEffect(() => chartData.value);
</script>

<template>
  <Line
    :data="chartData"
    :options="chartOptions"
  />
</template>


