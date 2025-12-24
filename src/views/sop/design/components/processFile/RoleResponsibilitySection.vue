<script setup lang="ts">
/**
 * 角色职责章节组件
 * @description 管理流程中的角色及其职责
 */
import { computed, ref, watch } from 'vue';
import type { RoleResponsibility } from './types';

const props = defineProps<{
  /** 角色职责列表 */
  data: RoleResponsibility[];
  /** 流程图中的角色列表 */
  roles?: Array<{ id: string; name: string; postIds?: string }>;
}>();

const emit = defineEmits<{
  (e: 'update', data: RoleResponsibility[]): void;
}>();

/** 本地数据 */
const localData = ref<RoleResponsibility[]>([]);

/** 监听外部数据变化 */
watch(
  () => props.data,
  val => {
    localData.value = val ? [...val] : [];
  },
  { immediate: true, deep: true }
);

/** 角色选项（从流程图中获取） */
const roleOptions = computed(() => {
  if (!props.roles) return [];
  return props.roles.map(r => ({ label: r.name, value: r.id }));
});

/** 添加角色职责 */
const addRole = () => {
  localData.value.push({
    id: Date.now().toString(),
    roleName: '',
    positionName: '',
    responsibility: ''
  });
  emitUpdate();
};

/** 从流程图同步角色 */
const syncFromGraph = () => {
  if (!props.roles || props.roles.length === 0) {
    window.$message?.warning('流程图中暂无角色');
    return;
  }
  const existingRoleIds = new Set(localData.value.map(r => r.roleId));
  const newRoles = props.roles
    .filter(r => !existingRoleIds.has(r.id))
    .map(r => ({
      id: Date.now().toString() + Math.random(),
      roleId: r.id,
      roleName: r.name,
      positionName: '',
      responsibility: ''
    }));
  localData.value = [...localData.value, ...newRoles];
  emitUpdate();
  window.$message?.success(`已同步 ${newRoles.length} 个角色`);
};

/** 删除角色职责 */
const removeRole = (index: number) => {
  localData.value.splice(index, 1);
  emitUpdate();
};

/** 触发更新 */
const emitUpdate = () => {
  emit('update', [...localData.value]);
};
</script>

<template>
  <div class="role-responsibility-section">
    <!-- 操作栏 -->
    <div class="section-toolbar">
      <NButton size="small" secondary @click="syncFromGraph">
        <template #icon>
          <SvgIcon icon="material-symbols:sync" :size="14" />
        </template>
        从流程图同步
      </NButton>
    </div>

    <!-- 空状态 -->
    <div v-if="localData.length === 0" class="empty-state">
      <div class="empty-icon">
        <SvgIcon icon="material-symbols:group-outline" :size="32" />
      </div>
      <span class="empty-text">暂无角色职责</span>
      <span class="empty-hint">可从流程图同步或手动添加</span>
    </div>

    <!-- 角色职责列表 -->
    <div v-else class="role-list">
      <div v-for="(item, index) in localData" :key="item.id || index" class="role-item">
        <div class="role-header">
          <div class="role-index">
            <SvgIcon icon="material-symbols:person-outline" :size="12" />
            <span>{{ index + 1 }}</span>
          </div>
          <NButton size="tiny" quaternary type="error" @click="removeRole(index)">
            <template #icon>
              <SvgIcon icon="material-symbols:close" :size="14" />
            </template>
          </NButton>
        </div>
        <div class="role-content">
          <div class="role-row">
            <div class="role-field">
              <span class="field-label">角色名称</span>
              <NInput v-model:value="item.roleName" placeholder="角色名称" size="small" @blur="emitUpdate">
                <template #prefix>
                  <SvgIcon icon="material-symbols:badge-outline" :size="14" class="input-icon" />
                </template>
              </NInput>
            </div>
            <div class="role-field">
              <span class="field-label">岗位名称</span>
              <NInput v-model:value="item.positionName" placeholder="岗位名称" size="small" @blur="emitUpdate">
                <template #prefix>
                  <SvgIcon icon="material-symbols:work-outline" :size="14" class="input-icon" />
                </template>
              </NInput>
            </div>
          </div>
          <div class="role-field">
            <span class="field-label">角色职责</span>
            <NInput
              v-model:value="item.responsibility"
              type="textarea"
              placeholder="请描述该角色在流程中的职责..."
              :rows="2"
              size="small"
              @blur="emitUpdate"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 添加按钮 -->
    <NButton size="small" dashed block class="add-btn" @click="addRole">
      <template #icon>
        <SvgIcon icon="material-symbols:add" :size="14" />
      </template>
      添加角色职责
    </NButton>
  </div>
</template>

<style scoped lang="scss">
.role-responsibility-section {
  .section-toolbar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 12px;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px;
    margin-bottom: 12px;
    background-color: var(--n-color-modal);
    border-radius: 8px;
    border: 1px dashed var(--n-border-color);

    .empty-icon {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      background-color: #13c2c215;
      color: #13c2c2;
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

  .role-list {
    margin-bottom: 12px;
  }

  .role-item {
    margin-bottom: 10px;
    padding: 12px;
    background-color: var(--n-color-modal);
    border-radius: 8px;
    border: 1px solid var(--n-border-color);
    transition: border-color 0.2s;

    &:last-child {
      margin-bottom: 0;
    }

    &:hover {
      border-color: var(--n-primary-color-hover);
    }
  }

  .role-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .role-index {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 600;
    color: #13c2c2;
    background-color: #13c2c215;
    padding: 4px 8px;
    border-radius: 4px;
  }

  .role-content {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .role-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .role-field {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .field-label {
      font-size: 12px;
      color: var(--n-text-color-3);
      padding-left: 2px;
    }

    .input-icon {
      color: var(--n-text-color-3);
    }
  }

  .add-btn {
    margin-top: 4px;
  }
}
</style>
