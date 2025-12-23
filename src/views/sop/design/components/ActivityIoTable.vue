<script setup lang="ts">
import { computed, h } from 'vue';
import { NButton, NDataTable, NInput, NSpace, NPopconfirm } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'ActivityIoTable'
});

interface Props {
  /** IO数据 */
  data: Api.Sop.ActivityIoOperateParams[];
  /** IO类型 */
  ioType: 'input' | 'output';
  /** 是否只读 */
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  ioType: 'input',
  readonly: false
});

const emit = defineEmits<{
  'update:data': [value: Api.Sop.ActivityIoOperateParams[]];
}>();

/** 标题 */
const title = computed(() => (props.ioType === 'input' ? '输入' : '输出'));

/** 来源/去向标签 */
const sourceLabel = computed(() => (props.ioType === 'input' ? '来源' : '去向'));

/** 更新数据 */
function updateData(newData: Api.Sop.ActivityIoOperateParams[]) {
  emit('update:data', newData);
}

/** 添加行 */
function handleAdd() {
  const newItem: Api.Sop.ActivityIoOperateParams = {
    ioId: undefined,
    activityId: undefined,
    ioType: props.ioType,
    ioCode: '',
    ioName: '',
    ioSource: '',
    fileId: undefined,
    orderNum: props.data.length + 1
  };
  updateData([...props.data, newItem]);
}

/** 删除行 */
function handleDelete(index: number) {
  const newData = [...props.data];
  newData.splice(index, 1);
  // 重新排序
  newData.forEach((item, i) => {
    item.orderNum = i + 1;
  });
  updateData(newData);
}

/** 更新单元格 */
function handleCellUpdate(index: number, key: keyof Api.Sop.ActivityIoOperateParams, value: any) {
  const newData = [...props.data];
  (newData[index] as any)[key] = value;
  updateData(newData);
}

/** 表格列定义 */
const columns = computed<DataTableColumns<Api.Sop.ActivityIoOperateParams>>(() => {
  const cols: DataTableColumns<Api.Sop.ActivityIoOperateParams> = [
    {
      title: '序号',
      key: 'orderNum',
      width: 60,
      align: 'center',
      render: (_row, index) => index + 1
    },
    {
      title: `${title.value}名称`,
      key: 'ioName',
      render: (row, index) => {
        if (props.readonly) {
          return row.ioName || '-';
        }
        return h(NInput, {
          value: row.ioName,
          size: 'small',
          placeholder: `请输入${title.value}名称`,
          onUpdateValue: (val: string) => handleCellUpdate(index, 'ioName', val)
        });
      }
    },
    {
      title: sourceLabel.value,
      key: 'ioSource',
      width: 150,
      render: (row, index) => {
        if (props.readonly) {
          return row.ioSource || '-';
        }
        return h(NInput, {
          value: row.ioSource,
          size: 'small',
          placeholder: `请输入${sourceLabel.value}`,
          onUpdateValue: (val: string) => handleCellUpdate(index, 'ioSource', val)
        });
      }
    }
  ];

  // 非只读模式添加操作列
  if (!props.readonly) {
    cols.push({
      title: '操作',
      key: 'actions',
      width: 80,
      align: 'center',
      render: (_row, index) =>
        h(
          NPopconfirm,
          {
            onPositiveClick: () => handleDelete(index)
          },
          {
            trigger: () =>
              h(
                NButton,
                { text: true, type: 'error', size: 'small' },
                { default: () => '删除' }
              ),
            default: () => '确定删除吗？'
          }
        )
    });
  }

  return cols;
});

/** 表格行Key - 优先使用ioId，否则使用索引 */
function rowKey(row: Api.Sop.ActivityIoOperateParams, index: number) {
  return row.ioId ?? `new-${index}`;
}
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- 工具栏 -->
    <div v-if="!readonly" class="mb-2">
      <NButton size="small" type="primary" @click="handleAdd">
        添加{{ title }}
      </NButton>
    </div>

    <!-- 表格 -->
    <NDataTable
      :columns="columns"
      :data="data"
      :row-key="rowKey"
      :bordered="false"
      :single-line="false"
      size="small"
      flex-height
      class="flex-1"
    />

    <!-- 空状态 -->
    <div v-if="data.length === 0 && readonly" class="text-center text-gray-400 py-8">
      暂无{{ title }}数据
    </div>
  </div>
</template>
