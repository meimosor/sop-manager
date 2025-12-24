<script setup lang="ts">
/**
 * 权限信息章节组件
 * @description 配置流程的查阅权限（角色/岗位/部门）
 */
import { computed, ref, watch } from 'vue';
import { type ViewPermission, permissionTypeOptions } from './types';

const props = defineProps<{
  /** 查阅权限列表 */
  data: ViewPermission[];
  /** 是否只读模式 */
  readonly?: boolean;
  /** 角色选项 */
  roleOptions?: Array<{ label: string; value: string }>;
  /** 岗位选项 */
  postOptions?: Array<{ label: string; value: string }>;
  /** 部门选项 */
  deptOptions?: Array<{ label: string; value: string }>;
}>();

const emit = defineEmits<{
  (e: 'update', data: ViewPermission[]): void;
}>();

/** 本地数据 */
const localData = ref<ViewPermission[]>([]);

/** 新增权限表单 */
const newPermission = ref<{ type: 'role' | 'post' | 'dept'; targetId: string }>({
  type: 'role',
  targetId: ''
});

/** 权限类型配置 */
const permissionTypeConfig: Record<string, { color: string; icon: string }> = {
  role: { color: '#1890ff', icon: 'material-symbols:badge-outline' },
  post: { color: '#52c41a', icon: 'material-symbols:work-outline' },
  dept: { color: '#fa8c16', icon: 'material-symbols:apartment' }
};

/** 监听外部数据变化 */
watch(
  () => props.data,
  val => {
    localData.value = val ? [...val] : [];
  },
  { immediate: true, deep: true }
);

/** 当前类型的选项列表 */
const currentOptions = computed(() => {
  switch (newPermission.value.type) {
    case 'role':
      return props.roleOptions || [];
    case 'post':
      return props.postOptions || [];
    case 'dept':
      return props.deptOptions || [];
    default:
      return [];
  }
});

/** 获取权限类型标签 */
const getTypeLabel = (type: string) => {
  const opt = permissionTypeOptions.find(o => o.value === type);
  return opt?.label || type;
};

/** 添加权限 */
const addPermission = () => {
  if (!newPermission.value.targetId) {
    window.$message?.warning('请选择权限目标');
    return;
  }
  const exists = localData.value.some(
    p => p.type === newPermission.value.type && p.targetId === newPermission.value.targetId
  );
  if (exists) {
    window.$message?.warning('该权限已存在');
    return;
  }
  const opt = currentOptions.value.find(o => o.value === newPermission.value.targetId);
  localData.value.push({
    id: Date.now().toString(),
    type: newPermission.value.type,
    targetId: newPermission.value.targetId,
    targetName: opt?.label || ''
  });
  newPermission.value.targetId = '';
  emitUpdate();
};

/** 删除权限 */
const removePermission = (index: number) => {
  localData.value.splice(index, 1);
  emitUpdate();
};

/** 触发更新 */
const emitUpdate = () => {
  emit('update', [...localData.value]);
};

/** 按类型分组的权限列表 */
const groupedPermissions = computed(() => {
  const groups: Record<string, ViewPermission[]> = {
    role: [],
    post: [],
    dept: []
  };
  localData.value.forEach(p => {
    if (groups[p.type]) {
      groups[p.type].push(p);
    }
  });
  return groups;
});

/** 是否有权限数据 */
const hasPermissions = computed(() => localData.value.length > 0);
</script>

<template>
  <div class="permission-section">
    <!-- 添加权限表单 -->
    <div v-if="!readonly" class="add-form">
      <div class="add-form-row">
        <NSelect v-model:value="newPermission.type" :options="permissionTypeOptions" size="small" class="type-select" />
        <NSelect
          v-model:value="newPermission.targetId"
          :options="currentOptions"
          placeholder="选择目标"
          filterable
          clearable
          size="small"
          class="target-select"
        />
        <NButton type="primary" size="small" @click="addPermission">
          <template #icon>
            <SvgIcon icon="material-symbols:add" :size="14" />
          </template>
          添加
        </NButton>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="!hasPermissions" class="empty-state">
      <div class="empty-icon">
        <SvgIcon icon="material-symbols:lock-open-outline" :size="32" />
      </div>
      <span class="empty-text">暂未配置查阅权限</span>
      <span class="empty-hint">默认所有人可查阅此流程</span>
    </div>

    <!-- 权限列表 -->
    <div v-else class="permission-list">
      <!-- 角色权限 -->
      <div v-if="groupedPermissions.role.length > 0" class="permission-group">
        <div class="group-header">
          <div
            class="group-icon"
            :style="{ backgroundColor: permissionTypeConfig.role.color + '15', color: permissionTypeConfig.role.color }"
          >
            <SvgIcon :icon="permissionTypeConfig.role.icon" :size="12" />
          </div>
          <span class="group-label">角色</span>
          <span class="group-count">{{ groupedPermissions.role.length }}</span>
        </div>
        <div class="group-items">
          <NTag
            v-for="item in groupedPermissions.role"
            :key="item.id"
            size="small"
            round
            closable
            :disabled="readonly"
            :color="{
              color: permissionTypeConfig.role.color + '15',
              textColor: permissionTypeConfig.role.color,
              borderColor: permissionTypeConfig.role.color + '30'
            }"
            @close="removePermission(localData.indexOf(item))"
          >
            {{ item.targetName }}
          </NTag>
        </div>
      </div>

      <!-- 岗位权限 -->
      <div v-if="groupedPermissions.post.length > 0" class="permission-group">
        <div class="group-header">
          <div
            class="group-icon"
            :style="{ backgroundColor: permissionTypeConfig.post.color + '15', color: permissionTypeConfig.post.color }"
          >
            <SvgIcon :icon="permissionTypeConfig.post.icon" :size="12" />
          </div>
          <span class="group-label">岗位</span>
          <span class="group-count">{{ groupedPermissions.post.length }}</span>
        </div>
        <div class="group-items">
          <NTag
            v-for="item in groupedPermissions.post"
            :key="item.id"
            size="small"
            round
            closable
            :disabled="readonly"
            :color="{
              color: permissionTypeConfig.post.color + '15',
              textColor: permissionTypeConfig.post.color,
              borderColor: permissionTypeConfig.post.color + '30'
            }"
            @close="removePermission(localData.indexOf(item))"
          >
            {{ item.targetName }}
          </NTag>
        </div>
      </div>

      <!-- 部门权限 -->
      <div v-if="groupedPermissions.dept.length > 0" class="permission-group">
        <div class="group-header">
          <div
            class="group-icon"
            :style="{ backgroundColor: permissionTypeConfig.dept.color + '15', color: permissionTypeConfig.dept.color }"
          >
            <SvgIcon :icon="permissionTypeConfig.dept.icon" :size="12" />
          </div>
          <span class="group-label">部门</span>
          <span class="group-count">{{ groupedPermissions.dept.length }}</span>
        </div>
        <div class="group-items">
          <NTag
            v-for="item in groupedPermissions.dept"
            :key="item.id"
            size="small"
            round
            closable
            :disabled="readonly"
            :color="{
              color: permissionTypeConfig.dept.color + '15',
              textColor: permissionTypeConfig.dept.color,
              borderColor: permissionTypeConfig.dept.color + '30'
            }"
            @close="removePermission(localData.indexOf(item))"
          >
            {{ item.targetName }}
          </NTag>
        </div>
      </div>
    </div>

    <!-- 提示信息 -->
    <div class="section-tip">
      <SvgIcon icon="material-symbols:info-outline" :size="14" />
      <span>配置后仅指定的角色、岗位或部门可查阅此流程</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.permission-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.add-form {
  padding-bottom: 14px;
  border-bottom: 1px dashed var(--n-border-color);
}

.add-form-row {
  display: flex;
  gap: 8px;
  align-items: center;

  .type-select {
    width: 90px;
    flex-shrink: 0;
  }

  .target-select {
    flex: 1;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: var(--n-color-modal);
  border-radius: 8px;
  border: 1px dashed var(--n-border-color);

  .empty-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background-color: #fa8c1615;
    color: #fa8c16;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 12px;
  }

  .empty-text {
    font-size: 14px;
    color: var(--n-text-color-2);
    margin-bottom: 4px;
  }

  .empty-hint {
    font-size: 12px;
    color: var(--n-text-color-3);
  }
}

.permission-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.permission-group {
  padding: 10px 12px;
  background-color: var(--n-color-modal);
  border-radius: 6px;
  border: 1px solid var(--n-border-color);
}

.group-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.group-icon {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.group-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--n-text-color-2);
}

.group-count {
  font-size: 11px;
  color: var(--n-text-color-3);
  background-color: var(--n-color);
  padding: 1px 6px;
  border-radius: 10px;
}

.group-items {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.section-tip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  font-size: 12px;
  color: var(--n-text-color-3);
  background-color: var(--n-color-modal);
  border-radius: 6px;
  border: 1px dashed var(--n-border-color);

  :deep(svg) {
    color: var(--n-primary-color);
    flex-shrink: 0;
  }
}
</style>
