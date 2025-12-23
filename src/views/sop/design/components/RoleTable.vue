<script setup lang="ts">
import { computed, h } from 'vue';
import { NButton, NDataTable, NSpace, NTag, NPopconfirm, NColorPicker } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'RoleTable'
});

interface Props {
  /** 角色列表 */
  roles: Api.Sop.ProcessRole[];
  /** 是否只读 */
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  roles: () => [],
  readonly: false
});

const emit = defineEmits<{
  /** 编辑角色 */
  edit: [role: Api.Sop.ProcessRole];
  /** 删除角色 */
  delete: [roleId: CommonType.IdType];
  /** 颜色变更 */
  colorChange: [roleId: CommonType.IdType, color: string];
}>();

/** 角色类型标签颜色映射 */
const roleTypeTagMap: Record<string, { type: 'default' | 'info' | 'success' | 'warning' | 'error'; label: string }> = {
  normal: { type: 'default', label: '普通' },
  virtual: { type: 'info', label: '虚拟' },
  public: { type: 'success', label: '公共' },
  customer: { type: 'warning', label: '客户' }
};

/** 获取角色类型标签 */
function getRoleTypeTag(roleType: string) {
  const config = roleTypeTagMap[roleType] || { type: 'default', label: roleType };
  return h(NTag, { type: config.type, size: 'small' }, { default: () => config.label });
}

/** 表格列定义 */
const columns = computed<DataTableColumns<Api.Sop.ProcessRole>>(() => {
  const cols: DataTableColumns<Api.Sop.ProcessRole> = [
    {
      title: '序号',
      key: 'orderNum',
      width: 60,
      align: 'center'
    },
    {
      title: '角色名称',
      key: 'roleName',
      width: 150
    },
    {
      title: '角色类型',
      key: 'roleType',
      width: 100,
      align: 'center',
      render: row => getRoleTypeTag(row.roleType || 'normal')
    },
    {
      title: '关联岗位',
      key: 'postNames',
      width: 150,
      ellipsis: { tooltip: true },
      render: row => row.postNames || '-'
    },
    {
      title: '角色职责',
      key: 'responsibility',
      ellipsis: { tooltip: true },
      render: row => row.responsibility || '-'
    },
    {
      title: '泳道颜色',
      key: 'swimlaneColor',
      width: 100,
      align: 'center',
      render: row => {
        if (props.readonly) {
          return h('div', {
            style: {
              width: '24px',
              height: '24px',
              borderRadius: '4px',
              backgroundColor: row.swimlaneColor || '#E3F2FD',
              margin: '0 auto'
            }
          });
        }
        return h(NColorPicker, {
          value: row.swimlaneColor || '#E3F2FD',
          size: 'small',
          showAlpha: false,
          swatches: ['#E3F2FD', '#E8F5E9', '#FFF3E0', '#F3E5F5', '#E0F7FA', '#FBE9E7', '#F1F8E9', '#FCE4EC'],
          onUpdateValue: (val: string) => emit('colorChange', row.roleId, val)
        });
      }
    }
  ];

  // 非只读模式添加操作列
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
          <NPopconfirm onPositiveClick={() => emit('delete', row.roleId)}>
            {{
              trigger: () => (
                <NButton text type="error" size="small">
                  删除
                </NButton>
              ),
              default: () => '确定删除该角色吗？'
            }}
          </NPopconfirm>
        </NSpace>
      )
    });
  }

  return cols;
});

/** 表格行Key */
function rowKey(row: Api.Sop.ProcessRole) {
  return row.roleId;
}
</script>

<template>
  <NDataTable
    :columns="columns"
    :data="roles"
    :row-key="rowKey"
    :bordered="false"
    :single-line="false"
    size="small"
    flex-height
    class="h-full"
  />
</template>
