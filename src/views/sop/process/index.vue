<script setup lang="tsx">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { NDivider, NTag } from 'naive-ui';
import { fetchCopyProcess, fetchDeleteProcess, fetchGetProcessList } from '@/service/api/sop/process';
import { fetchGetArchitectureTreeSelect } from '@/service/api/sop/architecture';
import { useAppStore } from '@/store/modules/app';
import { defaultTransform, useNaivePaginatedTable, useTableOperate } from '@/hooks/common/table';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { transformSelectOptions } from '../utils/tree-utils';
import ProcessDrawer from './modules/process-drawer.vue';
import ProcessDetailDrawer from './modules/process-detail-drawer.vue';
import ProcessSearch from './modules/process-search.vue';

/**
 * 流程定义管理
 * @description 流程列表的增删改查、复制、跳转设计器
 */
defineOptions({
  name: 'SopProcess'
});

const router = useRouter();
const appStore = useAppStore();

// 架构树数据
const architectureOptions = ref<any[]>([]);

// 详情抽屉
const detailVisible = ref(false);
const detailProcessId = ref<CommonType.IdType>();

// 状态标签映射
const statusTagMap: Record<string, { type: 'default' | 'info' | 'success' | 'warning' | 'error'; label: string }> = {
  draft: { type: 'default', label: '草稿' },
  pending: { type: 'warning', label: '待审批' },
  published: { type: 'success', label: '已发布' },
  archived: { type: 'info', label: '已归档' }
};

const searchParams = ref<Api.Sop.ProcessSearchParams>({
  pageNum: 1,
  pageSize: 10,
  architectureId: null,
  processName: null,
  processCode: null,
  processStatus: null
});

// 先声明 tableOperate 相关变量
let handleEdit: (id: CommonType.IdType) => void;

const { columns, columnChecks, data, getData, getDataByPage, loading, mobilePagination } = useNaivePaginatedTable({
  api: () => fetchGetProcessList(searchParams.value),
  transform: response => defaultTransform(response),
  onPaginationParamsChange: params => {
    searchParams.value.pageNum = params.page;
    searchParams.value.pageSize = params.pageSize;
  },
  columns: () => [
    {
      type: 'selection',
      align: 'center',
      width: 48
    },
    {
      key: 'processCode',
      title: '流程编号',
      align: 'center',
      minWidth: 150
    },
    {
      key: 'processName',
      title: '流程名称',
      align: 'center',
      minWidth: 200,
      ellipsis: { tooltip: true }
    },
    {
      key: 'architectureName',
      title: '所属架构',
      align: 'center',
      minWidth: 150
    },
    {
      key: 'processStatus',
      title: '状态',
      align: 'center',
      minWidth: 100,
      render(row) {
        const status = statusTagMap[row.processStatus] || { type: 'default', label: row.processStatus };
        return (
          <NTag type={status.type} size="small">
            {status.label}
          </NTag>
        );
      }
    },
    {
      key: 'version',
      title: '版本',
      align: 'center',
      width: 80
    },
    {
      key: 'ownerName',
      title: '责任人',
      align: 'center',
      minWidth: 100
    },
    {
      key: 'createTime',
      title: '创建时间',
      align: 'center',
      minWidth: 180
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 180,
      fixed: 'right',
      render: row => {
        return (
          <div class="flex-center">
            <ButtonIcon
              text
              type="primary"
              icon="ant-design:eye-outlined"
              tooltipContent="查看"
              onClick={() => handleView(row)}
            />
            <NDivider vertical />
            <ButtonIcon
              text
              type="primary"
              icon="ant-design:edit-outlined"
              tooltipContent="编辑"
              onClick={() => handleEdit?.(row.processId!)}
            />
            <NDivider vertical />
            <ButtonIcon
              text
              type="primary"
              icon="ant-design:apartment-outlined"
              tooltipContent="设计"
              onClick={() => handleDesign(row)}
            />
            <NDivider vertical />
            <ButtonIcon
              text
              type="primary"
              icon="ant-design:copy-outlined"
              tooltipContent="复制"
              onClick={() => handleCopy(row)}
            />
            <NDivider vertical />
            <ButtonIcon
              text
              type="error"
              icon="ant-design:delete-outlined"
              tooltipContent="删除"
              popconfirmContent="确定删除该流程吗？"
              onPositiveClick={() => handleDelete(row.processId!)}
            />
          </div>
        );
      }
    }
  ]
});

const {
  drawerVisible,
  operateType,
  editingData,
  handleAdd,
  handleEdit: _handleEdit,
  checkedRowKeys,
  onBatchDeleted,
  onDeleted
} = useTableOperate(data, 'processId', getData);

// 赋值 handleEdit
handleEdit = _handleEdit;

/** 加载架构树 */
async function loadArchitectureTree() {
  try {
    const { data: treeData } = await fetchGetArchitectureTreeSelect();
    architectureOptions.value = transformSelectOptions(treeData || []);
  } catch {
    // 加载失败
  }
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
    window.$message?.success('复制成功');
    getData();
  } catch {
    window.$message?.error('复制失败');
  }
}

/** 删除 */
async function handleDelete(processId: CommonType.IdType) {
  const { error } = await fetchDeleteProcess([processId]);
  if (error) return;
  onDeleted();
}

/** 批量删除 */
async function handleBatchDelete() {
  const { error } = await fetchDeleteProcess(checkedRowKeys.value as CommonType.IdType[]);
  if (error) return;
  onBatchDeleted();
}

// 初始化
loadArchitectureTree();
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <ProcessSearch v-model:model="searchParams" :architecture-options="architectureOptions" @search="getDataByPage" />
    <NCard title="流程定义管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :disabled-delete="checkedRowKeys.length === 0"
          :loading="loading"
          :show-add="true"
          :show-delete="true"
          :show-export="false"
          @add="handleAdd"
          @delete="handleBatchDelete"
          @refresh="getData"
        />
      </template>
      <NDataTable
        v-model:checked-row-keys="checkedRowKeys"
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1400"
        :loading="loading"
        remote
        :row-key="row => row.processId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
      <ProcessDrawer
        v-model:visible="drawerVisible"
        :mode="operateType"
        :data="editingData"
        @close="refresh => refresh && getData()"
      />
      <ProcessDetailDrawer v-model:visible="detailVisible" :process-id="detailProcessId" />
    </NCard>
  </div>
</template>

<style scoped></style>
