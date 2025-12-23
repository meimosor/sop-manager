<script setup lang="ts">
import { computed, h } from 'vue';
import { NButton, NDataTable, NSpace, NPopconfirm, NTooltip } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'KpiTable'
});

interface Props {
  /** KPI列表 */
  kpis: Api.Sop.ProcessKpi[];
  /** 是否只读 */
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  kpis: () => [],
  readonly: false
});

const emit = defineEmits<{
  /** 编辑KPI */
  edit: [kpi: Api.Sop.ProcessKpi];
  /** 删除KPI */
  delete: [kpiId: CommonType.IdType];
}>();

/** 表格列定义 */
const columns = computed<DataTableColumns<Api.Sop.ProcessKpi>>(() => {
  const cols: DataTableColumns<Api.Sop.ProcessKpi> = [
    {
      title: '序号',
      key: 'orderNum',
      width: 60,
      align: 'center'
    },
    {
      title: 'KPI编号',
      key: 'kpiCode',
      width: 90
    },
    {
      title: 'KPI名称',
      key: 'kpiName',
      width: 150,
      ellipsis: { tooltip: true }
    },
    {
      title: '目的',
      key: 'kpiPurpose',
      width: 180,
      ellipsis: { tooltip: true },
      render: row => row.kpiPurpose || '-'
    },
    {
      title: '定义',
      key: 'kpiDefinition',
      width: 200,
      ellipsis: { tooltip: true },
      render: row => row.kpiDefinition || '-'
    },
    {
      title: '计算公式',
      key: 'kpiFormula',
      width: 180,
      ellipsis: { tooltip: true },
      render: row => {
        if (!row.kpiFormula) return '-';
        return h(
          NTooltip,
          { trigger: 'hover' },
          {
            trigger: () => h('code', { class: 'text-xs bg-gray-100 px-1 rounded' }, row.kpiFormula),
            default: () => row.kpiFormula
          }
        );
      }
    },
    {
      title: '单位',
      key: 'kpiUnit',
      width: 80,
      align: 'center',
      render: row => row.kpiUnit || '-'
    },
    {
      title: '目标值',
      key: 'targetValue',
      width: 100,
      align: 'center',
      render: row => row.targetValue || '-'
    }
  ];

  // 操作列
  if (!props.readonly) {
    cols.push({
      title: '操作',
      key: 'actions',
      width: 120,
      align: 'center',
      render: row => (
        <NSpace justify="center" size="small">
          <NButton
            text
            type="primary"
            size="small"
            onClick={() => emit('edit', row)}
          >
            编辑
          </NButton>
          <NPopconfirm onPositiveClick={() => emit('delete', row.kpiId)}>
            {{
              trigger: () => (
                <NButton text type="error" size="small">
                  删除
                </NButton>
              ),
              default: () => '确定删除该KPI指标吗？'
            }}
          </NPopconfirm>
        </NSpace>
      )
    });
  }

  return cols;
});

/** 表格行Key */
function rowKey(row: Api.Sop.ProcessKpi) {
  return row.kpiId;
}
</script>

<template>
  <NDataTable
    :columns="columns"
    :data="kpis"
    :row-key="rowKey"
    :bordered="false"
    :single-line="false"
    size="small"
    flex-height
    class="h-full"
  />
</template>
