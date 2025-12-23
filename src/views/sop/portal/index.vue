<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { NButton, NCard, NEmpty, NGrid, NGridItem, NSpin, NTag, useMessage } from 'naive-ui';
import {
  fetchFavoriteProcesses,
  fetchPortalStats,
  fetchRecentProcesses,
  removeFavorite
} from '@/service/api/sop/portal';
import SvgIcon from '@/components/custom/svg-icon.vue';

defineOptions({ name: 'SopPortal' });

const router = useRouter();
const message = useMessage();

const statsLoading = ref(false);
const recentLoading = ref(false);
const favoriteLoading = ref(false);

const stats = ref<Api.Sop.PortalStats>({
  processCount: 0,
  roleCount: 0,
  activityCount: 0,
  kpiCount: 0,
  publishedCount: 0,
  draftCount: 0,
  pendingCount: 0,
  favoriteCount: 0,
  recentCount: 0,
  todoCount: 0
});

const recentProcesses = ref<Api.Sop.Process[]>([]);
const favoriteProcesses = ref<Api.Sop.Process[]>([]);

const mainStatCards = computed(() => [
  {
    key: 'publishedCount',
    label: '已发布流程',
    value: stats.value.publishedCount,
    icon: 'ant-design:check-circle-outlined',
    color: '#10b981',
    bgColor: '#ecfdf5'
  },
  {
    key: 'draftCount',
    label: '草稿流程',
    value: stats.value.draftCount,
    icon: 'ant-design:file-text-outlined',
    color: '#3b82f6',
    bgColor: '#eff6ff'
  },
  {
    key: 'pendingCount',
    label: '待审批',
    value: stats.value.pendingCount,
    icon: 'ant-design:clock-circle-outlined',
    color: '#f59e0b',
    bgColor: '#fffbeb'
  },
  {
    key: 'processCount',
    label: '我的流程',
    value: stats.value.processCount,
    icon: 'ant-design:branches-outlined',
    color: '#8b5cf6',
    bgColor: '#f5f3ff'
  }
]);

const subStatCards = computed(() => [
  {
    key: 'roleCount',
    label: '流程角色',
    value: stats.value.roleCount,
    icon: 'ant-design:team-outlined',
    color: '#06b6d4',
    bgColor: '#ecfeff'
  },
  {
    key: 'activityCount',
    label: '流程活动',
    value: stats.value.activityCount,
    icon: 'ant-design:thunderbolt-outlined',
    color: '#ec4899',
    bgColor: '#fdf2f8'
  },
  {
    key: 'kpiCount',
    label: 'KPI指标',
    value: stats.value.kpiCount,
    icon: 'ant-design:bar-chart-outlined',
    color: '#f97316',
    bgColor: '#fff7ed'
  },
  {
    key: 'favoriteCount',
    label: '我的收藏',
    value: stats.value.favoriteCount,
    icon: 'ant-design:star-outlined',
    color: '#eab308',
    bgColor: '#fefce8'
  }
]);

const quickEntries = [
  {
    label: '新建流程',
    desc: '创建新的SOP流程',
    icon: 'ant-design:plus-circle-outlined',
    path: '/sop/process',
    color: '#10b981',
    bgColor: '#ecfdf5'
  },
  {
    label: '流程架构',
    desc: '管理流程分类架构',
    icon: 'ant-design:folder-open-outlined',
    path: '/sop/architecture',
    color: '#3b82f6',
    bgColor: '#eff6ff'
  },
  {
    label: '流程管理',
    desc: '查看所有流程列表',
    icon: 'ant-design:unordered-list-outlined',
    path: '/sop/process',
    color: '#8b5cf6',
    bgColor: '#f5f3ff'
  }
];

function getStatusConfig(status: string) {
  const map: Record<string, { text: string; color: string }> = {
    draft: { text: '草稿', color: '#6b7280' },
    pending: { text: '待审批', color: '#f59e0b' },
    published: { text: '已发布', color: '#10b981' },
    archived: { text: '已归档', color: '#6b7280' }
  };
  return map[status] || { text: status, color: '#6b7280' };
}

async function loadStats() {
  statsLoading.value = true;
  try {
    const { data, error } = await fetchPortalStats();
    if (!error && data) stats.value = data;
  } finally {
    statsLoading.value = false;
  }
}

async function loadRecentProcesses() {
  recentLoading.value = true;
  try {
    const { data, error } = await fetchRecentProcesses(5);
    if (!error && data) recentProcesses.value = data;
  } finally {
    recentLoading.value = false;
  }
}

async function loadFavoriteProcesses() {
  favoriteLoading.value = true;
  try {
    const { data, error } = await fetchFavoriteProcesses();
    if (!error && data) favoriteProcesses.value = data;
  } finally {
    favoriteLoading.value = false;
  }
}

function goToProcess(processId: CommonType.IdType) {
  router.push(`/sop/design/${processId}`);
}

function goToEntry(entry: (typeof quickEntries)[0]) {
  router.push(entry.path);
}

async function handleRemoveFavorite(processId: CommonType.IdType) {
  try {
    const { error } = await removeFavorite(processId);
    if (!error) {
      message.success('已取消收藏');
      await loadFavoriteProcesses();
      await loadStats();
    }
  } catch {
    message.error('取消收藏失败');
  }
}

onMounted(() => {
  Promise.all([loadStats(), loadRecentProcesses(), loadFavoriteProcesses()]);
});
</script>

<template>
  <div class="portal-container">
    <NSpin :show="statsLoading">
      <NGrid :x-gap="16" :y-gap="16" :cols="4" responsive="screen" item-responsive>
        <NGridItem v-for="card in mainStatCards" :key="card.key" span="4 s:2 m:1">
          <div class="stat-card" :style="{ '--card-color': card.color, '--card-bg': card.bgColor }">
            <div class="stat-icon-wrapper">
              <SvgIcon :icon="card.icon" class="text-28px" />
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-label">{{ card.label }}</div>
            </div>
          </div>
        </NGridItem>
      </NGrid>
      <NGrid :x-gap="16" :y-gap="16" :cols="4" responsive="screen" item-responsive class="mt-16px">
        <NGridItem v-for="card in subStatCards" :key="card.key" span="4 s:2 m:1">
          <div class="stat-card stat-card-sub" :style="{ '--card-color': card.color, '--card-bg': card.bgColor }">
            <div class="stat-icon-wrapper">
              <SvgIcon :icon="card.icon" class="text-24px" />
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-label">{{ card.label }}</div>
            </div>
          </div>
        </NGridItem>
      </NGrid>
    </NSpin>

    <NGrid :x-gap="16" :y-gap="16" :cols="3" responsive="screen" item-responsive class="mt-16px">
      <NGridItem span="3 m:1">
        <NCard class="portal-card h-full">
          <template #header>
            <div class="card-header"><span class="card-title">快捷入口</span></div>
          </template>
          <div class="quick-entry-list">
            <div
              v-for="entry in quickEntries"
              :key="entry.label"
              class="quick-entry-item"
              :style="{ '--entry-color': entry.color, '--entry-bg': entry.bgColor }"
              @click="goToEntry(entry)"
            >
              <div class="entry-icon">
                <SvgIcon :icon="entry.icon" class="text-22px" />
              </div>
              <div class="entry-info">
                <div class="entry-label">{{ entry.label }}</div>
                <div class="entry-desc">{{ entry.desc }}</div>
              </div>
              <SvgIcon icon="ant-design:right-outlined" class="entry-arrow text-16px" />
            </div>
          </div>
        </NCard>
      </NGridItem>

      <NGridItem span="3 m:1">
        <NCard class="portal-card h-full">
          <template #header>
            <div class="card-header">
              <span class="card-title">最近访问</span>
              <NButton text size="small" type="primary" @click="router.push('/sop/process')">查看全部</NButton>
            </div>
          </template>
          <NSpin :show="recentLoading">
            <template v-if="recentProcesses.length > 0">
              <div class="process-list">
                <div
                  v-for="process in recentProcesses"
                  :key="process.processId"
                  class="process-item"
                  @click="goToProcess(process.processId)"
                >
                  <div class="process-info">
                    <div class="process-name">{{ process.processName }}</div>
                    <div class="process-code">{{ process.processCode }}</div>
                  </div>
                  <NTag
                    :bordered="false"
                    size="small"
                    round
                    :style="{
                      backgroundColor: getStatusConfig(process.processStatus).color + '18',
                      color: getStatusConfig(process.processStatus).color
                    }"
                  >
                    {{ getStatusConfig(process.processStatus).text }}
                  </NTag>
                </div>
              </div>
            </template>
            <NEmpty v-else description="暂无访问记录" class="py-32px" />
          </NSpin>
        </NCard>
      </NGridItem>

      <NGridItem span="3 m:1">
        <NCard class="portal-card h-full">
          <template #header>
            <div class="card-header">
              <span class="card-title">我的收藏</span>
              <NButton text size="small" type="primary" @click="router.push('/sop/process')">查看全部</NButton>
            </div>
          </template>
          <NSpin :show="favoriteLoading">
            <template v-if="favoriteProcesses.length > 0">
              <div class="process-list">
                <div v-for="process in favoriteProcesses" :key="process.processId" class="process-item">
                  <div class="process-info" @click="goToProcess(process.processId)">
                    <div class="process-name">{{ process.processName }}</div>
                    <div class="process-code">{{ process.processCode }}</div>
                  </div>
                  <NButton
                    quaternary
                    circle
                    size="small"
                    class="favorite-btn"
                    @click.stop="handleRemoveFavorite(process.processId)"
                  >
                    <template #icon>
                      <SvgIcon icon="ant-design:star-filled" class="text-16px" style="color: #eab308" />
                    </template>
                  </NButton>
                </div>
              </div>
            </template>
            <NEmpty v-else description="暂无收藏流程" class="py-32px" />
          </NSpin>
        </NCard>
      </NGridItem>
    </NGrid>
  </div>
</template>

<style scoped>
.portal-container {
  padding: 4px;
}
.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}
.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}
.stat-card-sub {
  padding: 16px 20px;
}
.stat-card-sub .stat-value {
  font-size: 22px;
}
.stat-icon-wrapper {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--card-bg);
  color: var(--card-color);
  flex-shrink: 0;
}
.stat-card-sub .stat-icon-wrapper {
  width: 44px;
  height: 44px;
}
.stat-content {
  flex: 1;
  min-width: 0;
}
.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
}
.stat-label {
  font-size: 13px;
  color: #6b7280;
  margin-top: 4px;
}
.portal-card {
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
.portal-card :deep(.n-card-header) {
  padding: 16px 20px 12px;
}
.portal-card :deep(.n-card__content) {
  padding: 0 20px 20px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
}
.quick-entry-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.quick-entry-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: var(--entry-bg);
}
.quick-entry-item:hover {
  transform: translateX(4px);
}
.entry-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  color: var(--entry-color);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
.entry-info {
  flex: 1;
  min-width: 0;
}
.entry-label {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}
.entry-desc {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}
.entry-arrow {
  color: #9ca3af;
  transition: transform 0.2s;
}
.quick-entry-item:hover .entry-arrow {
  transform: translateX(4px);
  color: var(--entry-color);
}
.process-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.process-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}
.process-item:hover {
  background-color: #f9fafb;
}
.process-info {
  flex: 1;
  min-width: 0;
}
.process-name {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.process-code {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 2px;
}
.favorite-btn {
  opacity: 0.7;
  transition: opacity 0.2s;
}
.favorite-btn:hover {
  opacity: 1;
}
.dark .stat-card {
  background: var(--n-color);
}
.dark .stat-value,
.dark .card-title,
.dark .entry-label,
.dark .process-name {
  color: #f3f4f6;
}
.dark .process-item:hover {
  background-color: rgba(255, 255, 255, 0.05);
}
.dark .entry-icon {
  background: rgba(255, 255, 255, 0.1);
}
</style>
