<script setup lang="ts">
import { ref, reactive, onMounted, h } from 'vue';
import { useRouter } from 'vue-router';
import {
  NCard, NDataTable, NSpace, NButton, NInput, NSelect, NIcon, NSpin,
  NPopconfirm, NTag, useMessage
} from 'naive-ui';
import type { DataTableColumns, DataTableRowKey } from 'naive-ui';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined,
  ReloadOutlined, CopyOutlined, EyeOutlined
} from '@vicons/antd';
import { fetchGetProcessList, fetchDeleteProcess, fetchCopyProcess } from '@/service/api/sop/process';
import { fetchGetArchitectureTreeSelect } from '@/service/api/sop/architecture';
import { transformSelectOptions } from '../utils/tree-utils';
import ProcessDrawer from './modules/process-drawer.vue';
import ProcessDetailDrawer from './modules/process-detail-drawer.vue';

/**
 * 流程定义管理
 * @description 流程列表的增删改查、复制、跳转设计器
 */
defineOptions({
  name: 'SopProcess'
});

const router = useRouter();
const message = useMessage();

// 状态
const loading = ref(false);
const tableData = ref<Api.Sop.Process[]>([]);
const total = ref(0);
const checkedRowKeys = ref<DataTableRowKey[]>([]);

// 搜索条件
const searchParams = reactive({
  architectureId: null as number | null,
  processName: '',
  processCode: '',
  processStatus: null as string | null,
  pageNum: 1,
  pageSize: 10
});

// 架构树数据
const architectureOptions = ref<any[]>([]);

// 抽屉状态
const drawerVisible = ref(false);
const drawerMode = ref<'add' | 'edit'>('add');
const editData = ref<Api.Sop.Process | null>(null);

// 详情抽屉
const detailVisible = ref(false);
const detailProcessId = ref<CommonType.IdType>();

// 状态选项
const statusOptions = [
  { label: '全部', value: null },
  { label: '草稿', value: 'draft' },
  { label: '待审批', value: 'pending' },
  { label: '已发布', value: 'published' },
  { label: '已归档', value: 'archived' }
];

// 状态标签映射
const statusTagMap: Record<string, { type: 'default' | 'info' | 'success' | 'warning' | 'error'; label: string }> = {
  draft: { type: 'default', label: '草稿' },
  pending: { type: 'warning', label: '待审批' },
  published: { type: 'success', label: '已发布' },
  archived: { type: 'info', label: '已归档' }
};

// 表格列定义
const columns: DataTableColumns<Api.Sop.Process> = [
  { type: 'selection' },
  { title: '流程编号', key: 'processCode', width: 150 },
  { title: '流程名称', key: 'processName', width: 200, ellipsis: { tooltip: true } },
  { title: '所属架构', key: 'architectureName', width: 150 },
  {
    title: '状态',
    key: 'processStatus',
    width: 100,
    render: (row) => {
      const status = statusTagMap[row.processStatus] || { type: 'default', label: row.processStatus };
      return h(NTag, { type: status.type, size: 'small' }, { default: () => status.label });
    }
  },
  { title: '版本', key: 'version', width: 80 },
  { title: '责任人', key: 'ownerName', width: 100 },
  { title: '创建时间', key: 'createTime', width: 180 },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    fixed: 'right',
    render: (row) => {
      return h(NSpace, { size: 4 }, {
        default: () => [
          h(NButton, { size: 'small', quaternary: true, onClick: () => handleView(row) },
            { icon: () => h(NIcon, null, { default: () => h(EyeOutlined) }) }),
          h(NButton, { size: 'small', quaternary: true, onClick: () => handleEdit(row) },
            { icon: () => h(NIcon, null, { default: () => h(EditOutlined) }) }),
          h(NButton, { size: 'small', quaternary: true, onClick: () => handleDesign(row) },
            { default: () => '设计' }),
          h(NButton, { size: 'small', quaternary: true, onClick: () => handleCopy(row) },
            { icon: () => h(NIcon, null, { default: () => h(CopyOutlined) }) }),
          h(NPopconfirm, { onPositiveClick: () => handleDelete([row.processId]) }, {
            trigger: () => h(NButton, { size: 'small', quaternary: true, type: 'error' },
              { icon: () => h(NIcon, null, { default: () => h(DeleteOutlined) }) }),
            default: () => '确定删除该流程吗？'
          })
        ]
      });
    }
  }
];

/** 加载架构树 */
async function loadArchitectureTree() {
  try {
    const { data } = await fetchGetArchitectureTreeSelect();
    architectureOptions.value = transformSelectOptions(data || []);
  } catch (error) {
    console.error('加载架构树失败:', error);
  }
}

/** 加载流程列表 */
async function loadData() {
  loading.value = true;
  try {
    const { data } = await fetchGetProcessList({
      ...searchParams,
      architectureId: searchParams.architectureId || undefined,
      processStatus: searchParams.processStatus || undefined
    });
    tableData.value = data?.rows || [];
    total.value = data?.total || 0;
  } catch (error) {
    console.error('加载流程列表失败:', error);
    message.error('加载流程列表失败');
  } finally {
    loading.value = false;
  }
}

/** 搜索 */
function handleSearch() {
  searchParams.pageNum = 1;
  loadData();
}

/** 重置 */
function handleReset() {
  searchParams.architectureId = null;
  searchParams.processName = '';
  searchParams.processCode = '';
  searchParams.processStatus = null;
  searchParams.pageNum = 1;
  loadData();
}

/** 分页变化 */
function handlePageChange(page: number) {
  searchParams.pageNum = page;
  loadData();
}

/** 每页条数变化 */
function handlePageSizeChange(pageSize: number) {
  searchParams.pageSize = pageSize;
  searchParams.pageNum = 1;
  loadData();
}

/** 新增 */
function handleAdd() {
  drawerMode.value = 'add';
  editData.value = null;
  drawerVisible.value = true;
}

/** 编辑 */
function handleEdit(row: Api.Sop.Process) {
  drawerMode.value = 'edit';
  editData.value = row;
  drawerVisible.value = true;
}

/** 查看详情 */
function handleView(row: Api.Sop.Process) {
  detailProcessId.value = row.processId;
  detailVisible.value = true;
}

/** 设计器 */
function handleDesign(row: Api.Sop.Process) {
  router.push({ path: '/sop/design', query: { processId: String(row.processId) } });
}

/** 复制 */
async function handleCopy(row: Api.Sop.Process) {
  try {
    await fetchCopyProcess(row.processId);
    message.success('复制成功');
    loadData();
  } catch (error) {
    console.error('复制失败:', error);
    message.error('复制失败');
  }
}

/** 删除 */
async function handleDelete(ids: CommonType.IdType[]) {
  try {
    await fetchDeleteProcess(ids);
    message.success('删除成功');
    checkedRowKeys.value = [];
    loadData();
  } catch (error) {
    console.error('删除失败:', error);
    message.error('删除失败');
  }
}

/** 批量删除 */
function handleBatchDelete() {
  if (checkedRowKeys.value.length === 0) {
    message.warning('请选择要删除的流程');
    return;
  }
  handleDelete(checkedRowKeys.value as CommonType.IdType[]);
}

/** 抽屉关闭 */
function handleDrawerClose(refresh?: boolean) {
  drawerVisible.value = false;
  if (refresh) {
    loadData();
  }
}

// 初始化
onMounted(() => {
  loadArchitectureTree();
  loadData();
});
</script>

<template>
  <div class="h-full flex flex-col gap-16px">
    <!-- 搜索区域 -->
    <NCard>
      <NSpace wrap :size="16">
        <NSelect
          v-model:value="searchParams.architectureId"
          :options="architectureOptions"
          placeholder="所属架构"
          clearable
          style="width: 200px"
        />
        <NInput
          v-model:value="searchParams.processName"
          placeholder="流程名称"
          clearable
          style="width: 200px"
          @keyup.enter="handleSearch"
        />
        <NInput
          v-model:value="searchParams.processCode"
          placeholder="流程编号"
          clearable
          style="width: 150px"
          @keyup.enter="handleSearch"
        />
        <NSelect
          v-model:value="searchParams.processStatus"
          :options="statusOptions"
          placeholder="状态"
          clearable
          style="width: 120px"
        />
        <NButton type="primary" @click="handleSearch">
          <template #icon><NIcon :component="SearchOutlined" /></template>
          搜索
        </NButton>
        <NButton @click="handleReset">
          <template #icon><NIcon :component="ReloadOutlined" /></template>
          重置
        </NButton>
      </NSpace>
    </NCard>

    <!-- 表格区域 -->
    <NCard class="flex-1" content-style="height: 100%; display: flex; flex-direction: column;">
      <!-- 工具栏 -->
      <NSpace class="mb-12px">
        <NButton type="primary" @click="handleAdd">
          <template #icon><NIcon :component="PlusOutlined" /></template>
          新增
        </NButton>
        <NPopconfirm @positive-click="handleBatchDelete">
          <template #trigger>
            <NButton type="error" :disabled="checkedRowKeys.length === 0">
              <template #icon><NIcon :component="DeleteOutlined" /></template>
              批量删除
            </NButton>
          </template>
          确定删除选中的 {{ checkedRowKeys.length }} 条流程吗？
        </NPopconfirm>
      </NSpace>

      <!-- 表格 -->
      <NSpin :show="loading" class="flex-1">
        <NDataTable
          v-model:checked-row-keys="checkedRowKeys"
          :columns="columns"
          :data="tableData"
          :row-key="(row: Api.Sop.Process) => row.processId"
          :scroll-x="1200"
          flex-height
          class="h-full"
          :pagination="{
            page: searchParams.pageNum,
            pageSize: searchParams.pageSize,
            itemCount: total,
            showSizePicker: true,
            pageSizes: [10, 20, 50],
            onChange: handlePageChange,
            onUpdatePageSize: handlePageSizeChange
          }"
        />
      </NSpin>
    </NCard>

    <!-- 新增/编辑抽屉 -->
    <ProcessDrawer
      v-model:visible="drawerVisible"
      :mode="drawerMode"
      :data="editData"
      @close="handleDrawerClose"
    />

    <!-- 详情抽屉 -->
    <ProcessDetailDrawer
      v-model:visible="detailVisible"
      :process-id="detailProcessId"
    />
  </div>
</template>

<style scoped>
</style>
