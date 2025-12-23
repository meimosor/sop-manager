<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { NCard, NGrid, NGridItem, NSpin, NTag, NButton, NEmpty, NIcon, useMessage } from 'naive-ui';
import {
  CheckmarkCircle,
  DocumentText,
  Time,
  GitBranch,
  People,
  Flash,
  Analytics,
  Star,
  Add,
  FolderOpen,
  List,
  ChevronForward,
  StarOutline
} from '@vicons/ionicons5';
import {
  fetchPortalStats,
  fetchRecentProcesses,
  fetchFavoriteProcesses,
  removeFavorite
} from '@/service/api/sop/portal';

/**
 * SOP门户首页
 * @description SOP模块入口页面，展示统计数据、快捷入口、最近访问、收藏流程等
 */
defineOptions({
  name: 'SopPortal'
});

const router = useRouter();
const message = useMessage();

// 加载状态
const statsLoading = ref(false);
const recentLoading = ref(false);
const favoriteLoading = ref(false);

// 统计数据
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

// 最近访问流程
const recentProcesses = ref<Api.Sop.Process[]>([]);

// 收藏流程
const favoriteProcesses = ref<Api.Sop.Process[]>([]);

// 统计卡片配置（上排4个主要指标）
const mainStatCards = computed(() => [
  { key: 'publishedCount', label: '已发布流程', value: stats.value.publishedCount, icon: CheckmarkCircle, color: '#10b981', bgColor: '#ecfdf5' },
  { key: 'draftCount', label: '草稿流程', value: stats.value.draftCount, icon: DocumentText, color: '#3b82f6', bgColor: '#eff6ff' },
  { key: 'pendingCount', label: '待审批', value: stats.value.pendingCount, icon: Time, color: '#f59e0b', bgColor: '#fffbeb' },
  { key: 'processCount', label: '我的流程', value: stats.value.processCount, icon: GitBranch, color: '#8b5cf6', bgColor: '#f5f3ff' }
]);

// 统计卡片配置（下排4个次要指标）
const subStatCards = computed(() => [
  { key: 'roleCount', label: '流程角色', value: stats.value.roleCount, icon: People, color: '#06b6d4', bgColor: '#ecfeff' },
  { key: 'activityCount', label: '流程活动', value: stats.value.activityCount, icon: Flash, color: '#ec4899', bgColor: '#fdf2f8' },
  { key: 'kpiCount', label: 'KPI指标', value: stats.value.kpiCount, icon: Analytics, color: '#f97316', bgColor: '#fff7ed' },
  { key: 'favoriteCount', label: '我的收藏', value: stats.value.favoriteCount, icon: Star, color: '#eab308', bgColor: '#fefce8' }
]);

// 快捷入口配置
const quickEntries = [
  { label: '新建流程', desc: '创建新的SOP流程', icon: Add, path: '/sop/process', color: '#10b981', bgColor: '#ecfdf5' },
  { label: '流程架构', desc: '管理流程分类架构', icon: FolderOpen, path: '/sop/architecture', color: '#3b82f6', bgColor: '#eff6ff' },
  { label: '流程管理', desc: '查看所有流程列表', icon: List, path: '/sop/process', color: '#8b5cf6', bgColor: '#f5f3ff' }
];

// 获取状态配置
function getStatusConfig(status: string) {
  const map: Record<string, { type: 'default' | 'success' | 'warning' | 'error' | 'info'; text: string; color: string }> = {
    draft: { type: 'default', text: '草稿', color: '#6b7280' },
    pending: { type: 'warning', text: '待审批', color: '#f59e0b' },
    published: { type: 'success', text: '已发布', color: '#10b981' },
    archived: { type: 'info', text: '已归档', color: '#6b7280' }
  };
  return map[status] || { type: 'default', text: status, color: '#6b7280' };
}

// 加载统计数据
async function loadStats() {
  statsLoading.value = true;
  try {
    const { data, error } = await fetchPortalStats();
    if (!error && data) {
      stats.value = data;
    }
  } catch (e) {
    message.error('加载统计数据失败');
  } finally {
    statsLoading.value = false;
  }
}

// 加载最近访问
async function loadRecentProcesses() {
  recentLoading.value = true;
  try {
    const { data, error } = await fetchRecentProcesses(5);
    if (!error && data) {
      recentProcesses.value = data;
    }
  } catch (e) {
    message.error('加载最近访问失败');
  } finally {
    recentLoading.value = false;
  }
}

// 加载收藏流程
async function loadFavoriteProcesses() {
  favoriteLoading.value = true;
  try {
    const { data, error } = await fetchFavoriteProcesses();
    if (!error && data) {
      favoriteProcesses.value = data;
    }
  } catch (e) {
    message.error('加载收藏列表失败');
  } finally {
    favoriteLoading.value = false;
  }
}

// 加载所有数据
async function loadData() {
  await Promise.all([loadStats(), loadRecentProcesses(), loadFavoriteProcesses()]);
}

// 跳转到流程详情/设计器
function goToProcess(processId: CommonType.IdType) {
  router.push(`/sop/design/${processId}`);
}

// 跳转到快捷入口
function goToEntry(entry: (typeof quickEntries)[0]) {
  router.push(entry.path);
}

// 取消收藏
async function handleRemoveFavorite(processId: CommonType.IdType) {
  try {
    const { error } = await removeFavorite(processId);
    if (!error) {
      message.success('已取消收藏');
      await loadFavoriteProcesses();
      await loadStats();
    }
  } catch (e) {
    message.error('取消收藏失败');
  }
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="portal-container">
    <!-- 统计卡片区域 -->
    <NSpin :show="statsLoading">
      <!-- 主要指标 -->
      <NGrid :x-gap="16" :y-gap="16" :cols="4" responsive="screen" item-responsive>
        <NGridItem v-for="card in mainStatCards" :key="card.key" span="4 s:2 m:1">
          <div class="stat-card" :style="{ '--card-color': card.color, '--card-bg': card.bgColor }">
            <div class="stat-icon-wrapper">
              <NIcon :component="card.icon" :size="28" />
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-label">{{ card.label }}</div>
            </div>
          </div>
        </NGridItem>
      </NGrid>

      <!-- 次要指标 -->
      <NGrid :x-gap="16" :y-gap="16" :cols="4" responsive="screen" item-responsive class="mt-16px">
        <NGridItem v-for="card in subStatCards" :key="card.key" span="4 s:2 m:1">
          <div class="stat-card stat-card-sub" :style="{ '--card-color': card.color, '--card-bg': card.bgColor }">
            <div class="stat-icon-wrapper">
              <NIcon :component="card.icon" :size="24" />
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-label">{{ card.label }}</div>
            </div>
          </div>
        </NGridItem>
      </NGrid>
    </NSpin>

    <!-- 快捷入口 + 最近访问 + 收藏 -->
    <NGrid :x-gap="16" :y-gap="16" :cols="3" responsive="screen" item-responsive class="mt-16px">
      <!-- 快捷入口 -->
      <NGridItem span="3 m:1">
        <NCard class="portal-card h-full">
          <template #header>
            <div class="card-header">
              <span class="card-title">快捷入口</span>
            </div>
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
                <NIcon :component="entry.icon" :size="22" />
              </div>
              <div class="entry-info">
                <div class="entry-label">{{ entry.label }}</div>
                <div class="entry-desc">{{ entry.desc }}</div>
              </div>
              <NIcon :component="ChevronForward" :size="16" class="entry-arrow" />
            </div>
          </div>
        </NCard>
      </NGridItem>

      <!-- 最近访问 -->
      <NGridItem span="3 m:1">
        <NCard class="portal-card h-full">
          <template #header>
            <div class="card-header">
              <span class="card-title">最近访问</span>
              <NButton text size="small" type="primary" @click="router.push('/sop/process')">
                查看全部
              </NButton>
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
                    :style="{ backgroundColor: getStatusConfig(process.processStatus).color + '15', color: getStatusConfig(process.processStatus).color }"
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

      <!-- 我的收藏 -->
      <NGridItem span="3 m:1">
        <NCard class="portal-card h-full">
          <template #header>
            <div class="card-header">
              <span class="card-title">我的收藏</span>
              <NButton text size="small" type="primary" @click="router.push('/sop/process')">
                查看全部
              </NButton>
            </div>
          </template>
          <NSpin :show="favoriteLoading">
            <template v-if="favoriteProcesses.length > 0">
              <div class="process-list">
                <div
                  v-for="process in favoriteProcesses"
                  :key="process.processId"
                  class="process-item"
                >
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
                      <NIcon :component="Star" :size="16" color="#eab308" />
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

/* 统计卡片 */
.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
  cursor: default;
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

/* 门户卡片 */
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

/* 快捷入口 */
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

/* 流程列表 */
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

/* 暗色模式适配 */
:deep(.dark) .stat-card,
:deep(.dark) .portal-card {
  background: #1f1f1f;
}

:deep(.dark) .stat-value,
:deep(.dark) .card-title,
:deep(.dark) .entry-label,
:deep(.dark) .process-name {
  color: #f3f4f6;
}

:deep(.dark) .process-item:hover {
  background-color: #2d2d2d;
}
</style>
