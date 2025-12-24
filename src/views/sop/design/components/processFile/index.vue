<script setup lang="ts">
/**
 * 流程文件主组件
 * @description 流程文件编辑器，包含10个章节的编辑功能
 * @version 1.0.0
 */
import { computed, ref, watch } from 'vue';
import { type ActivityDescription, type ProcessFileData, createEmptyProcessFileData } from './types';
import PurposeSection from './PurposeSection.vue';
import ScopeSection from './ScopeSection.vue';
import DriveRuleSection from './DriveRuleSection.vue';
import TermsSection from './TermsSection.vue';
import RoleResponsibilitySection from './RoleResponsibilitySection.vue';
import ActivityDescSection from './ActivityDescSection.vue';
import RelatedPoliciesSection from './RelatedPoliciesSection.vue';
import RelatedFilesSection from './RelatedFilesSection.vue';
import KpiSection from './KpiSection.vue';

/** Props 定义 */
const props = defineProps<{
  /** 流程ID */
  processId?: string;
  /** 初始数据 */
  initialData?: ProcessFileData;
  /** 流程图中的活动列表（用于自动生成活动说明） */
  activities?: ActivityDescription[];
  /** 流程图中的角色列表（用于角色职责） */
  roles?: Array<{ id: string; name: string; postIds?: string }>;
}>();

/** Emits 定义 */
const emit = defineEmits<{
  /** 数据变更事件 */
  (e: 'change', data: ProcessFileData): void;
  /** 保存事件 */
  (e: 'save', data: ProcessFileData): void;
}>();

/** 流程文件数据 */
const fileData = ref<ProcessFileData>(createEmptyProcessFileData());

/** 当前展开的章节 */
const expandedSections = ref<string[]>(['purpose', 'scope', 'driveRule']);

/** 监听初始数据变化 */
watch(
  () => props.initialData,
  data => {
    if (data) {
      fileData.value = { ...createEmptyProcessFileData(), ...data };
    }
  },
  { immediate: true, deep: true }
);

/** 监听活动列表变化，自动更新活动说明 */
watch(
  () => props.activities,
  activities => {
    if (activities && activities.length > 0) {
      fileData.value.activityDescriptions = activities;
    }
  },
  { immediate: true }
);

/** 章节配置 */
const sections = computed(() => [
  { key: 'purpose', title: '1. 目的', icon: 'material-symbols:flag-outline', color: '#1890ff', required: true },
  { key: 'scope', title: '2. 适用范围', icon: 'material-symbols:target', color: '#52c41a', required: true },
  {
    key: 'driveRule',
    title: '3. 流程驱动规则',
    icon: 'material-symbols:play-circle-outline',
    color: '#fa8c16',
    required: false
  },
  { key: 'terms', title: '4. 术语', icon: 'material-symbols:book-outline', color: '#722ed1', required: false },
  {
    key: 'roleResponsibility',
    title: '5. 角色/职责',
    icon: 'material-symbols:group-outline',
    color: '#13c2c2',
    required: false
  },
  {
    key: 'activityDesc',
    title: '6. 活动说明',
    icon: 'material-symbols:list-alt-outline',
    color: '#eb2f96',
    required: false,
    auto: true
  },
  {
    key: 'relatedPolicies',
    title: '7. 相关制度',
    icon: 'material-symbols:policy-outline',
    color: '#2f54eb',
    required: false
  },
  {
    key: 'relatedFiles',
    title: '8. 流程相关文件',
    icon: 'material-symbols:folder-open-outline',
    color: '#a0d911',
    required: false
  },
  {
    key: 'kpi',
    title: '9. 流程关键测评指标板',
    icon: 'material-symbols:analytics-outline',
    color: '#f5222d',
    required: false
  }
]);

/** 触发数据变更 */
const emitChange = () => {
  emit('change', fileData.value);
};

/** 更新目的 */
const updatePurpose = (value: string) => {
  fileData.value.purpose = value;
  emitChange();
};

/** 更新适用范围 */
const updateScope = (value: string) => {
  fileData.value.scope = value;
  emitChange();
};

/** 更新驱动规则 */
const updateDriveRule = (value: any) => {
  fileData.value.driveRule = value;
  emitChange();
};

/** 更新术语 */
const updateTerms = (value: any[]) => {
  fileData.value.terms = value;
  emitChange();
};

/** 更新角色职责 */
const updateRoleResponsibilities = (value: any[]) => {
  fileData.value.roleResponsibilities = value;
  emitChange();
};

/** 更新相关制度 */
const updateRelatedPolicies = (value: any[]) => {
  fileData.value.relatedPolicies = value;
  emitChange();
};

/** 更新相关文件 */
const updateRelatedFiles = (value: any[]) => {
  fileData.value.relatedFiles = value;
  emitChange();
};

/** 更新KPI指标 */
const updateKpiIndicators = (value: any[]) => {
  fileData.value.kpiIndicators = value;
  emitChange();
};

/** 保存数据 */
const handleSave = () => {
  emit('save', fileData.value);
};

/** 暴露方法 */
defineExpose({
  getData: () => fileData.value,
  setData: (data: ProcessFileData) => {
    fileData.value = { ...createEmptyProcessFileData(), ...data };
  }
});
</script>

<template>
  <div class="process-file">
    <!-- 头部操作栏 -->
    <div class="process-file-header">
      <div class="header-left">
        <div class="header-icon">
          <SvgIcon icon="material-symbols:description-outline" :size="20" />
        </div>
        <div class="header-info">
          <span class="header-title">流程文件</span>
          <span class="header-desc">编辑流程文档内容</span>
        </div>
      </div>
      <NButton size="small" type="primary" @click="handleSave">
        <template #icon>
          <SvgIcon icon="material-symbols:save-outline" />
        </template>
        保存
      </NButton>
    </div>

    <!-- 章节内容 -->
    <NScrollbar class="process-file-content">
      <NCollapse v-model:expanded-names="expandedSections" :accordion="false">
        <!-- 1. 目的 -->
        <NCollapseItem name="purpose">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[0].color + '15', color: sections[0].color }"
              >
                <SvgIcon :icon="sections[0].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[0].title }}</span>
              <NTag v-if="sections[0].required" size="small" type="error" :bordered="false">必填</NTag>
            </div>
          </template>
          <PurposeSection :value="fileData.purpose" @update="updatePurpose" />
        </NCollapseItem>

        <!-- 2. 适用范围 -->
        <NCollapseItem name="scope">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[1].color + '15', color: sections[1].color }"
              >
                <SvgIcon :icon="sections[1].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[1].title }}</span>
              <NTag v-if="sections[1].required" size="small" type="error" :bordered="false">必填</NTag>
            </div>
          </template>
          <ScopeSection :value="fileData.scope" @update="updateScope" />
        </NCollapseItem>

        <!-- 3. 流程驱动规则 -->
        <NCollapseItem name="driveRule">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[2].color + '15', color: sections[2].color }"
              >
                <SvgIcon :icon="sections[2].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[2].title }}</span>
            </div>
          </template>
          <DriveRuleSection :value="fileData.driveRule" @update="updateDriveRule" />
        </NCollapseItem>

        <!-- 4. 术语 -->
        <NCollapseItem name="terms">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[3].color + '15', color: sections[3].color }"
              >
                <SvgIcon :icon="sections[3].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[3].title }}</span>
              <NTag
                size="small"
                round
                :bordered="false"
                :color="{ color: sections[3].color + '15', textColor: sections[3].color }"
              >
                {{ fileData.terms.length }}
              </NTag>
            </div>
          </template>
          <TermsSection :data="fileData.terms" @update="updateTerms" />
        </NCollapseItem>

        <!-- 5. 角色/职责 -->
        <NCollapseItem name="roleResponsibility">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[4].color + '15', color: sections[4].color }"
              >
                <SvgIcon :icon="sections[4].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[4].title }}</span>
              <NTag
                size="small"
                round
                :bordered="false"
                :color="{ color: sections[4].color + '15', textColor: sections[4].color }"
              >
                {{ fileData.roleResponsibilities.length }}
              </NTag>
            </div>
          </template>
          <RoleResponsibilitySection
            :data="fileData.roleResponsibilities"
            :roles="roles"
            @update="updateRoleResponsibilities"
          />
        </NCollapseItem>

        <!-- 6. 活动说明（自动生成） -->
        <NCollapseItem name="activityDesc">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[5].color + '15', color: sections[5].color }"
              >
                <SvgIcon :icon="sections[5].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[5].title }}</span>
              <NTag size="small" type="info" :bordered="false">
                <template #icon>
                  <SvgIcon icon="material-symbols:auto-awesome" :size="12" />
                </template>
                自动生成
              </NTag>
            </div>
          </template>
          <ActivityDescSection :data="fileData.activityDescriptions" />
        </NCollapseItem>

        <!-- 7. 相关制度 -->
        <NCollapseItem name="relatedPolicies">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[6].color + '15', color: sections[6].color }"
              >
                <SvgIcon :icon="sections[6].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[6].title }}</span>
              <NTag
                size="small"
                round
                :bordered="false"
                :color="{ color: sections[6].color + '15', textColor: sections[6].color }"
              >
                {{ fileData.relatedPolicies.length }}
              </NTag>
            </div>
          </template>
          <RelatedPoliciesSection :data="fileData.relatedPolicies" @update="updateRelatedPolicies" />
        </NCollapseItem>

        <!-- 8. 流程相关文件 -->
        <NCollapseItem name="relatedFiles">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[7].color + '15', color: sections[7].color }"
              >
                <SvgIcon :icon="sections[7].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[7].title }}</span>
              <NTag
                size="small"
                round
                :bordered="false"
                :color="{ color: sections[7].color + '15', textColor: sections[7].color }"
              >
                {{ fileData.relatedFiles.length }}
              </NTag>
            </div>
          </template>
          <RelatedFilesSection :data="fileData.relatedFiles" @update="updateRelatedFiles" />
        </NCollapseItem>

        <!-- 9. 流程关键测评指标板 -->
        <NCollapseItem name="kpi">
          <template #header>
            <div class="section-header">
              <div
                class="section-icon"
                :style="{ backgroundColor: sections[8].color + '15', color: sections[8].color }"
              >
                <SvgIcon :icon="sections[8].icon" :size="14" />
              </div>
              <span class="section-title">{{ sections[8].title }}</span>
              <NTag
                size="small"
                round
                :bordered="false"
                :color="{ color: sections[8].color + '15', textColor: sections[8].color }"
              >
                {{ fileData.kpiIndicators.length }}
              </NTag>
            </div>
          </template>
          <KpiSection :data="fileData.kpiIndicators" @update="updateKpiIndicators" />
        </NCollapseItem>
      </NCollapse>
    </NScrollbar>
  </div>
</template>

<style scoped lang="scss">
.process-file {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: rgb(var(--container-bg-color));
  padding: 8px;
}

.process-file-header {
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

.process-file-content {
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

:global(.dark) .process-file-header {
  background-color: rgb(var(--container-bg-color));
}

:global(.dark) .header-icon {
  background-color: #555;
}
</style>
