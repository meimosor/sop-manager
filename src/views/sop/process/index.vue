<script setup lang="tsx">
/**
 * 流程定义管理
 * @description 左树右预览布局，左侧显示架构流程树，右侧显示流程图预览和操作按钮
 */
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { NButton, NCard, NPopconfirm, NSpace, NTag, NTooltip } from 'naive-ui';
import { fetchCopyProcess, fetchDeleteProcess, fetchGetProcessDetail } from '@/service/api/sop/process';
import SvgIcon from '@/components/custom/svg-icon.vue';
import ProcessTree from './modules/process-tree.vue';
import ProcessGraphPreview from './modules/process-graph-preview.vue';
import ProcessDrawer from './modules/process-drawer.vue';
import ProcessDetailDrawer from './modules/process-detail-drawer.vue';

defineOptions({
  name: 'SopProcess'
});

const router = useRouter();

// 树组件引用
const treeRef = ref<InstanceType<typeof ProcessTree>>();

// 当前选中的流程信息
const selectedProcess = ref<Api.Sop.Process | null>(null);
const selectedProcessId = ref<number | null>(null);

// 流程图预览数据
const graphData = ref('');
const graphLoading = ref(false);

// 抽屉状态
const drawerVisible = ref(false);
const drawerMode = ref<'add' | 'edit'>('add');
const detailVisible = ref(false);

// 状态标签映射
const statusTagMap: Record<string, { type: 'default' | 'info' | 'success' | 'warning' | 'error'; label: string }> = {
  draft: { type: 'default', label: '草稿' },
  pending: { type: 'warning', label: '待审批' },
  published: { type: 'success', label: '已发布' },
  archived: { type: 'info', label: '已归档' }
};

// 计算属性：当前流程状态标签
const currentStatusTag = computed(() => {
  if (!selectedProcess.value?.processStatus) return null;
  return (
    statusTagMap[selectedProcess.value.processStatus] || { type: 'default', label: selectedProcess.value.processStatus }
  );
});

/**
 * 处理选中架构节点
 */
function handleSelectArchitecture(_architectureId: number) {
  // 选中架构时清空流程预览
  selectedProcess.value = null;
  selectedProcessId.value = null;
  graphData.value = '';
}

/**
 * 处理选中流程节点
 */
async function handleSelectProcess(processId: number) {
  selectedProcessId.value = processId;
  graphLoading.value = true;

  try {
    const { data } = await fetchGetProcessDetail(processId);
    selectedProcess.value = data || null;
    graphData.value = data?.graphData || '';
  } catch {
    selectedProcess.value = null;
    graphData.value = '';
  } finally {
    graphLoading.value = false;
  }
}

/**
 * 处理清除选中
 */
function handleClearSelection() {
  selectedProcess.value = null;
  selectedProcessId.value = null;
  graphData.value = '';
}

/** 新增流程 */
function handleAdd() {
  drawerMode.value = 'add';
  drawerVisible.value = true;
}

/** 编辑流程 */
function handleEdit() {
  if (!selectedProcess.value) return;
  drawerMode.value = 'edit';
  drawerVisible.value = true;
}

/** 查看详情 */
function handleView() {
  if (!selectedProcessId.value) return;
  detailVisible.value = true;
}

/** 跳转流程设计器 */
function handleDesign() {
  if (!selectedProcessId.value) return;
  // 新标签页打开设计器
  const route = router.resolve({ name: 'sop-design-editor', params: { id: selectedProcessId.value } });
  window.open(route.href, '_blank');
}

/** 复制流程 */
async function handleCopy() {
  if (!selectedProcessId.value) return;
  try {
    await fetchCopyProcess(selectedProcessId.value);
    window.$message?.success('复制成功');
    treeRef.value?.refresh();
  } catch {
    window.$message?.error('复制失败');
  }
}

/** 删除流程 */
async function handleDelete() {
  if (!selectedProcessId.value) return;
  const { error } = await fetchDeleteProcess([selectedProcessId.value]);
  if (error) return;

  window.$message?.success('删除成功');
  selectedProcess.value = null;
  selectedProcessId.value = null;
  graphData.value = '';
  treeRef.value?.refresh();
}

/** 刷新树 */
function handleRefreshTree() {
  treeRef.value?.refresh();
}

/** 抽屉关闭回调 */
function handleDrawerClose(refresh?: boolean) {
  if (refresh) {
    treeRef.value?.refresh();
    // 如果是编辑模式，重新加载当前流程
    if (drawerMode.value === 'edit' && selectedProcessId.value) {
      handleSelectProcess(selectedProcessId.value);
    }
  }
}
</script>

<template>
  <div class="h-full flex gap-16px">
    <!-- 左侧架构流程树 -->
    <NCard title="流程架构" class="h-full w-320px flex-shrink-0">
      <template #header-extra>
        <NSpace :size="4">
          <NTooltip>
            <template #trigger>
              <NButton size="small" quaternary @click="handleAdd">
                <template #icon>
                  <SvgIcon icon="ant-design:plus-outlined" />
                </template>
              </NButton>
            </template>
            新增流程
          </NTooltip>
          <NTooltip>
            <template #trigger>
              <NButton size="small" quaternary @click="handleRefreshTree">
                <template #icon>
                  <SvgIcon icon="ant-design:reload-outlined" />
                </template>
              </NButton>
            </template>
            刷新
          </NTooltip>
        </NSpace>
      </template>
      <ProcessTree
        ref="treeRef"
        @select-architecture="handleSelectArchitecture"
        @select-process="handleSelectProcess"
        @clear-selection="handleClearSelection"
      />
    </NCard>

    <!-- 右侧流程图预览区 -->
    <NCard class="h-full flex-1">
      <template #header>
        <div class="flex items-center gap-12px">
          <SvgIcon icon="ant-design:apartment-outlined" class="text-18px" />
          <span>{{ selectedProcess?.processName || '流程图预览' }}</span>
          <!-- 流程信息标签 -->
          <template v-if="selectedProcess">
            <NTag v-if="currentStatusTag" :type="currentStatusTag.type" size="small">
              {{ currentStatusTag.label }}
            </NTag>
            <NTag type="info" size="small">V{{ selectedProcess.version || 1 }}</NTag>
          </template>
        </div>
      </template>

      <template #header-extra>
        <!-- 操作按钮组 -->
        <NSpace v-if="selectedProcess" :size="4">
          <NTooltip>
            <template #trigger>
              <NButton size="small" quaternary @click="handleView">
                <template #icon>
                  <SvgIcon icon="ant-design:eye-outlined" class="text-16px" />
                </template>
              </NButton>
            </template>
            查看详情
          </NTooltip>

          <NTooltip>
            <template #trigger>
              <NButton size="small" quaternary @click="handleDesign">
                <template #icon>
                  <SvgIcon icon="ant-design:edit-outlined" class="text-16px text-primary" />
                </template>
              </NButton>
            </template>
            设计流程
          </NTooltip>

          <NTooltip>
            <template #trigger>
              <NButton size="small" quaternary @click="handleEdit">
                <template #icon>
                  <SvgIcon icon="ant-design:form-outlined" class="text-16px" />
                </template>
              </NButton>
            </template>
            编辑属性
          </NTooltip>

          <NTooltip>
            <template #trigger>
              <NButton size="small" quaternary @click="handleCopy">
                <template #icon>
                  <SvgIcon icon="ant-design:copy-outlined" class="text-16px" />
                </template>
              </NButton>
            </template>
            复制流程
          </NTooltip>

          <NPopconfirm @positive-click="handleDelete">
            <template #trigger>
              <NTooltip>
                <template #trigger>
                  <NButton size="small" quaternary>
                    <template #icon>
                      <SvgIcon icon="ant-design:delete-outlined" class="text-16px text-error" />
                    </template>
                  </NButton>
                </template>
                删除流程
              </NTooltip>
            </template>
            确定删除该流程吗？
          </NPopconfirm>
        </NSpace>
      </template>

      <!-- 流程图预览 -->
      <ProcessGraphPreview :graph-data="graphData" :loading="graphLoading" class="h-full" />
    </NCard>

    <!-- 新增/编辑抽屉 -->
    <ProcessDrawer
      v-model:visible="drawerVisible"
      :mode="drawerMode"
      :data="drawerMode === 'edit' ? selectedProcess : null"
      @close="handleDrawerClose"
    />

    <!-- 详情抽屉 -->
    <ProcessDetailDrawer v-model:visible="detailVisible" :process-id="selectedProcessId ?? undefined" />
  </div>
</template>

<style scoped>
/* 修复 NCard 内容区域 flex 布局 */
:deep(.n-card__content) {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
  padding: 0 !important;
}

/* 右侧卡片内容区域需要 padding */
.flex-1 :deep(.n-card__content) {
  padding: 0 !important;
}
</style>
