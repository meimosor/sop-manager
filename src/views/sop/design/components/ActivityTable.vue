<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { NButton, NDataTable, NSpace, NTag, NPopconfirm } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'ActivityTable'
});

interface Props {
  /** 活动列表 */
  activities: Api.Sop.ProcessActivity[];
  /** 角色列表（用于显示角色名称） */
  roles: Api.Sop.ProcessRole[];
  /** 是否只读 */
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  activities: () => [],
  roles: () => [],
  readonly: false
});

const emit = defineEmits<{
  /** 编辑活动 */
  edit: [activity: Api.Sop.ProcessActivity];
  /** 删除活动 */
  delete: [activityId: CommonType.IdType];
  /** 定位到节点 */
  locate: [nodeId: string];
}>();

/** 角色ID到名称的映射 */
const roleNameMap = computed(() => {
  const map = new Map<CommonType.IdType, string>();
  props.roles.forEach(role => {
    if (role.roleId) {
      map.set(role.roleId, role.roleName);
    }
  });
  return map;
});

/** 获取角色名称 */
function getRoleName(roleId: CommonType.IdType | undefined): string {
  if (!roleId) return '-';
  return roleNameMap.value.get(roleId) || '-';
}

/** 表格列定义 */
const columns = computed<DataTableColumns<Api.Sop.ProcessActivity>>(() => {
  const cols: DataTableColumns<Api.Sop.ProcessActivity> = [
    {
      title: '序号',
      key: 'orderNum',
      width: 60,
      align: 'center'
    },
    {
      title: '活动编号',
      key: 'activityCode',
      width: 100
    },
    {
      title: '执行角色',
      key: 'roleId',
      width: 120,
      render: row => getRoleName(row.roleId)
    },
    {
      title: '活动名称',
      key: 'activityName',
      width: 180,
      ellipsis: { tooltip: true }
    },
    {
      title: '活动说明',
      key: 'description',
      ellipsis: { tooltip: true }
    },
    {
      title: '办理时限',
      key: 'timeLimit',
      width: 100
    },
    {
      title: 'KCP',
      key: 'isKcp',
      width: 60,
      align: 'center',
      render: row => {
        if (row.isKcp === '1') {
          return <NTag type="warning" size="small">是</NTag>;
        }
        return <NTag size="small">否</NTag>;
      }
    }
  ];

  // 非只读模式添加操作列
  if (!props.readonly) {
    cols.push({
      title: '操作',
      key: 'actions',
      width: 150,
      align: 'center',
      render: row => (
        <NSpace justify="center" size="small">
          {row.nodeId && (
            <NButton
              text
              type="info"
              size="small"
              onClick={() => emit('locate', row.nodeId!)}
            >
              定位
            </NButton>
          )}
          <NButton
            text
            type="primary"
            size="small"
            onClick={() => emit('edit', row)}
          >
            编辑
          </NButton>
          <NPopconfirm onPositiveClick={() => emit('delete', row.activityId)}>
            {{
              trigger: () => (
                <NButton text type="error" size="small">
                  删除
                </NButton>
              ),
              default: () => '确定删除该活动吗？'
            }}
          </NPopconfirm>
        </NSpace>
      )
    });
  }

  return cols;
});

/** 表格行Key */
function rowKey(row: Api.Sop.ProcessActivity) {
  return row.activityId;
}
</script>

<template>
  <NDataTable
    :columns="columns"
    :data="activities"
    :row-key="rowKey"
    :bordered="false"
    :single-line="false"
    size="small"
    flex-height
    class="h-full"
  />
</template>
