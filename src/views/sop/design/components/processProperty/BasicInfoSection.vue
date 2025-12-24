<script setup lang="ts">
/**
 * 基本信息章节组件
 * @description 编辑流程基本属性：编号、名称、范围、版本、有效期等
 */
import { computed, ref, watch } from 'vue';
import {
  type ProcessPropertyData,
  type ProcessStatus,
  getStatusLabel,
  getStatusType,
  validPeriodOptions
} from './types';

const props = defineProps<{
  /** 流程属性数据 */
  data: ProcessPropertyData;
  /** 是否只读模式 */
  readonly?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update', field: keyof ProcessPropertyData, value: any): void;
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

/** 状态标签类型 */
const statusTagType = computed(() => getStatusType(localData.value.status as ProcessStatus));

/** 状态标签文本 */
const statusLabel = computed(() => getStatusLabel(localData.value.status as ProcessStatus));

/** 格式化发布时间 */
const formattedPublishTime = computed(() => {
  if (!localData.value.publishTime) return '未发布';
  return localData.value.publishTime;
});

/** 更新字段 */
const updateField = (field: keyof ProcessPropertyData, value: any) => {
  emit('update', field, value);
};
</script>

<template>
  <div class="basic-info-section">
    <!-- 流程编号 -->
    <div class="form-item">
      <div class="form-label">
        <SvgIcon icon="material-symbols:tag" :size="12" />
        <span>流程编号</span>
      </div>
      <NInput :value="localData.processCode" placeholder="系统自动生成" disabled size="small">
        <template #prefix>
          <SvgIcon icon="material-symbols:numbers" :size="14" class="input-icon" />
        </template>
      </NInput>
    </div>

    <!-- 流程名称 -->
    <div class="form-item">
      <div class="form-label required">
        <SvgIcon icon="material-symbols:label-outline" :size="12" />
        <span>流程名称</span>
      </div>
      <NInput
        :value="localData.processName"
        placeholder="请输入流程名称"
        :disabled="readonly"
        size="small"
        @update:value="v => updateField('processName', v)"
      >
        <template #prefix>
          <SvgIcon icon="material-symbols:edit-outline" :size="14" class="input-icon" />
        </template>
      </NInput>
    </div>

    <!-- 适用范围 -->
    <div class="form-item">
      <div class="form-label">
        <SvgIcon icon="material-symbols:target" :size="12" />
        <span>适用范围</span>
      </div>
      <NInput
        :value="localData.scope"
        type="textarea"
        placeholder="请输入流程适用范围"
        :rows="2"
        :disabled="readonly"
        size="small"
        @update:value="v => updateField('scope', v)"
      />
    </div>

    <!-- 版本号 & 状态 -->
    <div class="form-row">
      <div class="form-item half">
        <div class="form-label">
          <SvgIcon icon="material-symbols:history" :size="12" />
          <span>版本号</span>
        </div>
        <div class="version-display">
          <span class="version-text">V{{ localData.version || 1 }}.0</span>
        </div>
      </div>
      <div class="form-item half">
        <div class="form-label">
          <SvgIcon icon="material-symbols:circle" :size="12" />
          <span>状态</span>
        </div>
        <div class="status-display">
          <NTag :type="statusTagType" size="small" round>{{ statusLabel }}</NTag>
        </div>
      </div>
    </div>

    <!-- 发布时间 & 有效期 -->
    <div class="form-row">
      <div class="form-item half">
        <div class="form-label">
          <SvgIcon icon="material-symbols:calendar-today" :size="12" />
          <span>发布时间</span>
        </div>
        <div class="readonly-display">
          <span>{{ formattedPublishTime }}</span>
        </div>
      </div>
      <div class="form-item half">
        <div class="form-label">
          <SvgIcon icon="material-symbols:schedule" :size="12" />
          <span>有效期</span>
        </div>
        <NSelect
          :value="localData.validPeriod"
          :options="validPeriodOptions"
          placeholder="选择有效期"
          :disabled="readonly"
          size="small"
          @update:value="v => updateField('validPeriod', v)"
        />
      </div>
    </div>

    <!-- 提示信息 -->
    <div class="section-tip">
      <SvgIcon icon="material-symbols:info-outline" :size="14" />
      <span>流程编号由系统自动生成，版本号在每次发布时自动递增</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.basic-info-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &.half {
    flex: 1;
  }
}

.form-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--n-text-color-3);
  padding-left: 2px;

  &.required::after {
    content: '*';
    color: #f5222d;
    margin-left: 2px;
  }

  :deep(svg) {
    opacity: 0.7;
  }
}

.form-row {
  display: flex;
  gap: 12px;
}

.input-icon {
  color: var(--n-text-color-3);
}

.version-display {
  padding: 6px 12px;
  background-color: var(--n-color-modal);
  border-radius: 4px;
  border: 1px solid var(--n-border-color);

  .version-text {
    font-size: 13px;
    font-weight: 600;
    color: var(--n-primary-color);
  }
}

.status-display {
  padding: 4px 0;
}

.readonly-display {
  padding: 6px 12px;
  background-color: var(--n-color-modal);
  border-radius: 4px;
  border: 1px solid var(--n-border-color);
  font-size: 13px;
  color: var(--n-text-color-3);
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
