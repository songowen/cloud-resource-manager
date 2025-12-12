import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import InstancesPage from '../pages/InstancesPage.vue';
import InstanceDetailPage from '../pages/InstanceDetailPage.vue';

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'instances', component: InstancesPage },
  { path: '/instances/:id', name: 'instance-detail', component: InstanceDetailPage, props: true }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;


