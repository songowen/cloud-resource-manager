<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { fetchInstances } from '../api/instances';
import type { InstanceSummary } from '../types';

const router = useRouter();
const instances = ref<InstanceSummary[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

async function load() {
  loading.value = true;
  error.value = null;
  try {
    instances.value = await fetchInstances();
  } catch (err) {
    error.value = err instanceof Error ? err.message : '불러오기 실패';
  } finally {
    loading.value = false;
  }
}

function openDetail(id: string) {
  router.push({ name: 'instance-detail', params: { id } });
}

onMounted(load);
</script>

<template>
  <section class="card">
    <header class="card-header">
      <div>
        <h2>인스턴스 목록</h2>
        <p class="sub">
          Docker 컨테이너를 클라우드 리소스처럼 관리하세요.
        </p>
      </div>
      <button
        class="button"
        :disabled="loading"
        @click="load"
      >
        새로고침
      </button>
    </header>

    <div
      v-if="error"
      class="error"
    >
      {{ error }}
    </div>
    <div v-else-if="loading">
      불러오는 중...
    </div>
    <table
      v-else
      class="table"
    >
      <thead>
        <tr>
          <th>Name</th>
          <th>Image</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="item in instances"
          :key="item.id"
        >
          <td>{{ item.name }}</td>
          <td>{{ item.image }}</td>
          <td>{{ item.status }}</td>
          <td>
            <button
              class="button secondary"
              @click="openDetail(item.id)"
            >
              상세보기
            </button>
          </td>
        </tr>
        <tr v-if="instances.length === 0">
          <td
            colspan="4"
            class="empty"
          >
            컨테이너가 없습니다.
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.sub {
  color: #94a3b8;
  margin: 4px 0 0;
}
.table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 16px;
}
.table th,
.table td {
  text-align: left;
  padding: 12px 10px;
  border-bottom: 1px solid #1f2937;
}
.table th {
  color: #cbd5e1;
  font-weight: 700;
}
.empty {
  text-align: center;
  color: #94a3b8;
  padding: 20px 0;
}
.error {
  color: #f87171;
  margin-top: 12px;
}
</style>


