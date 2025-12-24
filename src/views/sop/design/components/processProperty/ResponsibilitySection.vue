<script setup lang="ts">
/**
 * 责任信息章节组件
 * @description 配置流程责任人和责任部门
 */
import { ref, watch } from 'vue';
import type { ProcessPropertyData } from './types';

const props = defineProps<{
  /** 流程属性数据 */
  data: ProcessPropertyData;
  /** 是否只读模式 */
  readonly?: boolean;
  /** 用户选项列表 */
  userOptions?: Array<{ label: string; value: string }>;
  /** 部门选项列表 */
  deptOptions?: Array<{ label: string; value: string }>;
}>();

const emit = defineEmits<{
  (e: 'update', field: keyof ProcessPropertyData, value: any): void;
  (e: 'selectUser'): void;
  (e: 'selectDept'): void;
}>();

/** 本地数据 */
const localData = ref<Partial<ProcessPropertyData>>({});

/** 监听外部数据变化 */
watch(
  () => props.data,
  val => {
    localData.value = val ? { ...val } : {};
  },
  { immediate: true, deep: true }
);

/** 更新责任人 */
const updateOwner = (userId: string) => {
  const user = props.userOptions?.find(u => u.value === userId);
  emit('update', 'ownerId', userId);
  if (user) {
    emit('update', 'ownerName', user.label);
  }
};

/** 更新责任部门 */
const updateDept = (deptId: string) => {
  const dept = props.deptOptions?.find(d => d.value === deptId);
  emit('update', 'ownerDeptId', deptId);
  if (dept) {
    emit('update', 'ownerDeptName', dept.label);
  }
};

/** 打开用户选择器 */
const openUserSelector = () => {
  emit('selectUser');
};

/** 打开部门选择器 */
const openDeptSelector = () => {
  emit('selectDept');
};
</script>

<template>
  <div class="responsibility-section">
    <!-- 流程责任人 -->
    <div class="form-item">
      <div class="form-label">
        <SvgIcon icon="material-symbols:person-outline" :size="12" />
        <span>流程责任人</span>
      </div>
      <div class="select-wrapper">
        <NSelect
          v-if="userOptions && userOptions.length > 0"
          :value="localData.ownerId"
          :options="userOptions"
          placeholder="选择责任人"
          filterable
          clearable
          :disabled="readonly"
          size="small"
          @update:value="updateOwner"
        >
          <template #empty>
            <div class="select-empty">
              <SvgIcon icon="material-symbols:person-off-outline" :size="24" />
              <span>暂无可选用户</span>
            </div>
          </template>
        </NSelect>
        <NInput
          v-else
          :value="localData.ownerName"
          placeholder="点击选择责任人"
          readonly
          size="small"
          @click="openUserSelector"
        >
          <template #prefix>
            <SvgIcon icon="material-symbols:person-outline" :size="14" class="input-icon" />
          </template>
          <template #suffix>
            <NButton text size="tiny" :disabled="readonly" @click.stop="openUserSelector">
              <SvgIcon icon="material-symbols:person-search-outline" :size="14" />
            </NButton>
          </template>
        </NInput>
      </div>
    </div>

    <!-- 责任部门 -->
    <div class="form-item">
      <div class="form-label">
        <SvgIcon icon="material-symbols:apartment" :size="12" />
        <span>责任部门</span>
      </div>
      <div class="select-wrapper">
        <NSelect
          v-if="deptOptions && deptOptions.length > 0"
          :value="localData.ownerDeptId"
          :options="deptOptions"
          placeholder="选择责任部门"
          filterable
          clearable
          :disabled="readonly"
          size="small"
          @update:value="updateDept"
        >
          <template #empty>
            <div class="select-empty">
              <SvgIcon icon="material-symbols:domain-disabled" :size="24" />
              <span>暂无可选部门</span>
            </div>
          </template>
        </NSelect>
        <NInput
          v-else
          :value="localData.ownerDeptName"
          placeholder="点击选择责任部门"
          readonly
          size="small"
          @click="openDeptSelector"
        >
          <template #prefix>
            <SvgIcon icon="material-symbols:apartment" :size="14" class="input-icon" />
          </template>
          <template #suffix>
            <NButton text size="tiny" :disabled="readonly" @click.stop="openDeptSelector">
              <SvgIcon icon="material-symbols:search" :size="14" />
            </NButton>
          </template>
        </NInput>
      </div>
    </div>

    <!-- 提示信息 -->
    <div class="section-tip">
      <SvgIcon icon="material-symbols:info-outline" :size="14" />
      <span>责任人负责流程的维护和更新，责任部门为流程的归属部门</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.responsibility-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--n-text-color-3);
  padding-left: 2px;

  :deep(svg) {
    opacity: 0.7;
  }
}

.select-wrapper {
  width: 100%;
}

.input-icon {
  color: var(--n-text-color-3);
}

.select-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  color: var(--n-text-color-3);
  gap: 6px;

  span {
    font-size: 12px;
  }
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
