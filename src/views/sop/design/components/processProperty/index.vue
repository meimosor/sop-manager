<script setup lang="ts">
/**
 * 流程属性主组件
 * @description 流程属性编辑器，包含基本信息、责任信息、权限信息三个章节
 * @version 1.0.0
 */
import { computed, ref, watch } from 'vue';
import { type ProcessPropertyData, type ViewPermission, createEmptyPropertyData } from './types';
import BasicInfoSection from './BasicInfoSection.vue';
import ResponsibilitySection from './ResponsibilitySection.vue';
import PermissionSection from './PermissionSection.vue';

/** Props 定义 */
const props = defineProps<{
  /** 流程ID */
  processId?: string;
  /** 初始数据 */
  initialData?: ProcessPropertyData;
  /** 是否只读模式 */
  readonly?: boolean;
  /** 用户选项列表 */
  userOptions?: Array<{ label: string; value: string }>;
  /** 部门选项列表 */
  deptOptions?: Array<{ label: string; value: string }>;
  /** 角色选项列表 */
  roleOptions?: Array<{ label: string; value: string }>;
  /** 岗位选项列表 */
  postOptions?: Array<{ label: string; value: string }>;
}>();

/** Emits 定义 */
const emit = defineEmits<{
  /** 数据变更事件 */
  (e: 'change', data: ProcessPropertyData): void;
  /** 保存事件 */
  (e: 'save', data: ProcessPropertyData): void;
  /** 选择用户事件 */
  (e: 'selectUser'): void;
  /** 选择部门事件 */
  (e: 'selectDept'): void;
}>();

/** 流程属性数据 */
const propertyData = ref<ProcessPropertyData>(createEmptyPropertyData());

/** 当前展开的章节 */
const expandedSections = ref<string[]>(['basic', 'responsibility']);

/** 监听初始数据变化 */
watch(
  () => props.initialData,
  data => {
    if (data) {
      propertyData.value = { ...createEmptyPropertyData(), ...data };
    }
  },
  { immediate: true, deep: true }
);

/** 章节配置 */
const sections = computed(() => [
  { key: 'basic', title: '基本信息', icon: 'material-symbols:info-outline', color: '#1890ff' },
  { key: 'responsibility', title: '责任信息', icon: 'material-symbols:person-outline', color: '#52c41a' },
  { key: 'permission', title: '权限信息', icon: 'material-symbols:lock-outline', color: '#fa8c16' }
]);

/** 触发数据变更 */
const emitChange = () => {
  emit('change', propertyData.value);
};

/** 更新基本信息字段 */
const updateBasicField = (field: keyof ProcessPropertyData, value: any) => {
  (propertyData.value as any)[field] = value;
  emitChange();
};

/** 更新责任信息字段 */
const updateResponsibilityField = (field: keyof ProcessPropertyData, value: any) => {
  (propertyData.value as any)[field] = value;
  emitChange();
};

/** 更新权限信息 */
const updatePermissions = (data: ViewPermission[]) => {
  propertyData.value.viewPermissions = data;
  emitChange();
};

/** 保存数据 */
const handleSave = () => {
  emit('save', propertyData.value);
};

/** 暴露方法 */
defineExpose({
  getData: () => propertyData.value,
  setData: (data: ProcessPropertyData) => {
    propertyData.value = { ...createEmptyPropertyData(), ...data };
  },
  validate: () => {
    const errors: string[] = [];
    if (!propertyData.value.processName?.trim()) {
      errors.push('流程名称不能为空');
    }
    return errors;
  }
});
</script>

<template>
  <div class="process-property">
    <!-- 头部操作栏 -->
    <div class="process-property-header">
      <div class="header-left">
        <div class="header-icon">
          <SvgIcon icon="material-symbols:settings-outline" :size="20" />
        </div>
        <div class="header-info">
          <span class="header-title">流程属性</span>
          <span class="header-desc">配置流程基本信息</span>
        </div>
      </div>
      <NButton v-if="!readonly" size="small" type="primary" @click="handleSave">
        <template #icon>
          <SvgIcon icon="material-symbols:save-outline" />
        </template>
        保存
      </NButton>
    </div>

    <!-- 章节内容 -->
    <NScrollbar class="process-property-content">
      <NCollapse v-model:expanded-names="expandedSections" :accordion="false">
        <!-- 基本信息 -->
        <NCollapseItem name="basic">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[0].color + '15', color: sections[0].color }"
              >
                <SvgIcon :icon="sections[0].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[0].title }}</span>
            </div>
          </template>
          <BasicInfoSection :data="propertyData" :readonly="readonly" @update="updateBasicField" />
        </NCollapseItem>

        <!-- 责任信息 -->
        <NCollapseItem name="responsibility">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[1].color + '15', color: sections[1].color }"
              >
                <SvgIcon :icon="sections[1].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[1].title }}</span>
            </div>
          </template>
          <ResponsibilitySection
            :data="propertyData"
            :readonly="readonly"
            :user-options="userOptions"
            :dept-options="deptOptions"
            @update="updateResponsibilityField"
            @select-user="emit('selectUser')"
            @select-dept="emit('selectDept')"
          />
        </NCollapseItem>

        <!-- 权限信息 -->
        <NCollapseItem name="permission">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[2].color + '15', color: sections[2].color }"
              >
                <SvgIcon :icon="sections[2].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[2].title }}</span>
              <NTag
                size="small"
                round
                :bordered="false"
                :color="{ color: sections[2].color + '15', textColor: sections[2].color }"
              >
                {{ propertyData.viewPermissions.length }}
              </NTag>
            </div>
          </template>
          <PermissionSection
            :data="propertyData.viewPermissions"
            :readonly="readonly"
            :role-options="roleOptions"
            :post-options="postOptions"
            :dept-options="deptOptions"
            @update="updatePermissions"
          />
        </NCollapseItem>
      </NCollapse>
    </NScrollbar>
  </div>
</template>

<style scoped lang="scss">
.process-property {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: rgb(var(--container-bg-color));
  padding: 8px;
}

.process-property-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--n-border-color);
  background-color: rgb(var(--container-bg-color));
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background-color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.header-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--n-text-color-1);
}

.header-desc {
  font-size: 12px;
  color: var(--n-text-color-3);
}

.process-property-content {
  flex: 1;
  overflow: hidden;
  background-color: rgb(var(--container-bg-color));

  :deep(.n-scrollbar-content) {
    padding: 8px;
  }

  :deep(.n-collapse) {
    background-color: transparent;

    .n-collapse-item {
      margin-bottom: 8px;
      border: 1px solid var(--n-border-color);
      border-radius: 8px;
      overflow: hidden;
      transition: border-color 0.2s;
      background-color: rgb(var(--container-bg-color));

      &:last-child {
        margin-bottom: 0;
      }

      &:hover {
        border-color: #999;
      }
    }

    .n-collapse-item__header {
      padding: 12px 14px;
      background-color: rgb(var(--container-bg-color));
    }

    .n-collapse-item__content-inner {
      padding: 14px;
      background-color: rgb(var(--container-bg-color));
    }
  }
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.section-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--n-text-color-1);
}

:global(.dark) .process-property-header {
  background-color: rgb(var(--container-bg-color));
}

:global(.dark) .header-icon {
  background-color: #555;
}
</style>
