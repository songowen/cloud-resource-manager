<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  fetchInstances,
  fetchInstanceLogs,
  fetchInstanceStats,
  removeInstance,
  startInstance,
  stopInstance
} from '../api/instances';
import type { InstanceSummary, InstanceStats } from '../types';
import StatsChart from '../components/StatsChart.vue';

const route = useRoute();
const router = useRouter();
const instanceId = computed(() => route.params.id as string);
const POLL_MS = Number(import.meta.env.VITE_STATS_POLL_MS) || 4000;

const instance = ref<InstanceSummary | null>(null);
const statsHistory = ref<{ label: string; cpu: number; mem: number }[]>([]);
const logs = ref<string[]>([]);
const loading = ref(false);
const statsLoading = ref(false);
const logLoading = ref(false);
const error = ref<string | null>(null);
let timer: number | null = null;

function parseCpu(cpu: string): number {
  return Number(cpu.replace('%', '')) || 0;
}

function parseMem(mem: string): number {
  const value = mem.split('/')[0]?.trim() ?? '0';
  if (value.toLowerCase().includes('gib')) {
    return Number(value.replace(/[^0-9.]/g, '')) * 1024;
  }
  return Number(value.replace(/[^0-9.]/g, ''));
}

async function loadInstance() {
  loading.value = true;
  try {
    const list = await fetchInstances();
    instance.value = list.find((item) => item.id.startsWith(instanceId.value)) ?? null;
  } catch (err) {
    error.value = err instanceof Error ? err.message : '인스턴스 정보를 불러올 수 없습니다.';
  } finally {
    loading.value = false;
  }
}

async function loadStats() {
  statsLoading.value = true;
  try {
    const data: InstanceStats = await fetchInstanceStats(instanceId.value);
    const now = new Date();
    statsHistory.value.push({
      label: now.toLocaleTimeString(),
      cpu: parseCpu(data.cpu),
      mem: parseMem(data.mem)
    });
    if (statsHistory.value.length > 12) {
      statsHistory.value.shift();
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : '스탯 정보를 불러올 수 없습니다.';
  } finally {
    statsLoading.value = false;
  }
}

async function loadLogs() {
  logLoading.value = true;
  try {
    const data = await fetchInstanceLogs(instanceId.value);
    logs.value = data.logs;
  } catch (err) {
    error.value = err instanceof Error ? err.message : '로그를 불러올 수 없습니다.';
  } finally {
    logLoading.value = false;
  }
}

async function handleAction(action: 'start' | 'stop' | 'remove') {
  try {
    if (action === 'start') await startInstance(instanceId.value);
    if (action === 'stop') await stopInstance(instanceId.value);
    if (action === 'remove') {
      await removeInstance(instanceId.value);
      router.push('/');
      return;
    }
    await loadInstance();
  } catch (err) {
    error.value = err instanceof Error ? err.message : '액션 실행에 실패했습니다.';
  }
}

onMounted(async () => {
  await loadInstance();
  await loadStats();
  await loadLogs();
  timer = window.setInterval(loadStats, POLL_MS);
});

onBeforeUnmount(() => {
  if (timer) window.clearInterval(timer);
});

const labels = computed(() => statsHistory.value.map((s) => s.label));
const cpuData = computed(() => statsHistory.value.map((s) => s.cpu));
const memData = computed(() => statsHistory.value.map((s) => s.mem));
</script>

<template>
  <div class="layout">
    <section class="card">
      <header class="card-header">
        <div>
          <p class="eyebrow">
            Instance
          </p>
          <h2>{{ instance?.name ?? instanceId }}</h2>
          <p class="muted">
            {{ instance?.image }}
          </p>
        </div>
        <div class="actions">
          <button
            class="button secondary"
            :disabled="loading"
            @click="handleAction('start')"
          >
            START
          </button>
          <button
            class="button secondary"
            :disabled="loading"
            @click="handleAction('stop')"
          >
            STOP
          </button>
          <button
            class="button danger"
            :disabled="loading"
            @click="handleAction('remove')"
          >
            REMOVE
          </button>
        </div>
      </header>
      <div v-if="loading">
        불러오는 중...
      </div>
      <div v-else>
        <p>Status: {{ instance?.status ?? '알 수 없음' }}</p>
        <p>ID: {{ instanceId }}</p>
      </div>
      <p
        v-if="error"
        class="error"
      >
        {{ error }}
      </p>
    </section>

    <section class="card">
      <header class="card-header">
        <h3>리소스 모니터링</h3>
        <button
          class="button secondary"
          :disabled="statsLoading"
          @click="loadStats"
        >
          즉시 업데이트
        </button>
      </header>
      <div v-if="statsHistory.length === 0">
        스탯 데이터가 없습니다.
      </div>
      <StatsChart
        v-else
        :labels="labels"
        :cpu-data="cpuData"
        :mem-data="memData"
      />
    </section>

    <section class="card">
      <header class="card-header">
        <h3>최근 로그 (50줄)</h3>
        <button
          class="button secondary"
          :disabled="logLoading"
          @click="loadLogs"
        >
          새로고침
        </button>
      </header>
      <div
        v-if="logs.length"
        class="logs"
      >
        <pre
          v-for="(line, idx) in logs"
          :key="idx"
        >{{ line }}</pre>
      </div>
      <div
        v-else
        class="muted"
      >
        로그가 없습니다.
      </div>
    </section>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.actions {
  display: flex;
  gap: 8px;
}
.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8;
  font-size: 12px;
  margin: 0 0 4px;
}
.muted {
  color: #94a3b8;
}
.logs {
  background: #0b1220;
  border: 1px solid #1f2937;
  border-radius: 8px;
  padding: 12px;
  max-height: 260px;
  overflow: auto;
}
pre {
  margin: 0;
  font-family: 'SFMono-Regular', Consolas, ui-monospace, monospace;
  color: #e2e8f0;
}
.error {
  color: #f87171;
}
</style>

