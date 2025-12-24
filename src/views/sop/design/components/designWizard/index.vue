<script setup lang="ts">
/**
 * 设计向导主组件
 * @description 引导用户完成流程设计的5个步骤，支持验证和状态管理
 * @version 2.0.0
 */
import { computed, ref, watch } from 'vue';
import { type StepStatus, type WizardStep, defaultSteps } from './types';

/** Props 定义 */
const props = defineProps<{
  /** 流程ID */
  processId?: string;
  /** 是否有流程图数据 */
  hasGraphData?: boolean;
  /** 流程文件是否完整 */
  hasFileData?: boolean;
  /** 流程属性是否完整 */
  hasPropertyData?: boolean;
  /** 流程文件必填字段 */
  filePurpose?: string;
  fileScope?: string;
  /** 流程属性必填字段 */
  propertyName?: string;
  propertyOwnerId?: string;
  propertyOwnerDeptId?: string;
  /** 活动数量 */
  activityCount?: number;
  /** 规范检查是否通过 */
  validationPassed?: boolean;
}>();

/** Emits 定义 */
const emit = defineEmits<{
  /** 步骤变更 */
  (e: 'stepChange', step: number, stepKey: string): void;
  /** 提交审批 */
  (e: 'submit'): void;
  /** 跳转到指定步骤修复问题 */
  (e: 'gotoFix', stepKey: string, field?: string): void;
  /** 触发规范检查弹窗 */
  (e: 'validate'): void;
}>();

/** 当前步骤索引 */
const currentStep = ref(0);

/** 步骤列表 */
const steps = ref<WizardStep[]>(JSON.parse(JSON.stringify(defaultSteps)));

/** 当前步骤配置 */
const currentStepConfig = computed(() => steps.value[currentStep.value]);

/** 是否可以进入下一步 */
const canNext = computed(() => {
  if (currentStep.value >= steps.value.length - 1) return false;
  // 验证步骤需要通过才能下一步
  if (currentStepConfig.value.key === 'validation') {
    return props.validationPassed === true;
  }
  return true;
});

/** 是否可以提交 */
const canSubmit = computed(() => {
  return currentStep.value === steps.value.length - 1 && props.validationPassed === true;
});

/** 更新步骤状态 */
const updateStepStatus = (stepKey: string, status: StepStatus) => {
  const step = steps.value.find(s => s.key === stepKey);
  if (step) {
    step.status = status;
  }
};

/** 监听当前步骤变化 */
watch(currentStep, (newStep, oldStep) => {
  // 更新步骤状态
  if (oldStep < newStep) {
    steps.value[oldStep].status = 'completed';
  }
  steps.value[newStep].status = 'active';

  // 进入验证步骤时触发弹窗
  if (steps.value[newStep].key === 'validation') {
    emit('validate');
  }
});

/** 下一步 */
const handleNext = () => {
  if (canNext.value && currentStep.value < steps.value.length - 1) {
    currentStep.value += 1;
    emit('stepChange', currentStep.value, currentStepConfig.value.key);
  }
};

/** 上一步 */
const handlePrev = () => {
  if (currentStep.value > 0) {
    currentStep.value -= 1;
    emit('stepChange', currentStep.value, currentStepConfig.value.key);
  }
};

/** 跳转到指定步骤 */
const goToStep = (index: number) => {
  if (index >= 0 && index < steps.value.length) {
    currentStep.value = index;
    emit('stepChange', currentStep.value, currentStepConfig.value.key);
  }
};

/** 跳转到指定步骤（通过key） */
const goToStepByKey = (stepKey: string, field?: string) => {
  const index = steps.value.findIndex(s => s.key === stepKey);
  if (index >= 0) {
    goToStep(index);
    emit('gotoFix', stepKey, field);
  }
};

/** 提交审批 */
const handleSubmit = () => {
  if (canSubmit.value) {
    emit('submit');
  }
};

/** 暴露方法 */
defineExpose({
  goToStep,
  goToStepByKey,
  updateStepStatus,
  getCurrentStep: () => currentStep.value
});
</script>

<template>
  <div class="design-wizard">
    <!-- 头部 -->
    <div class="wizard-header">
      <SvgIcon icon="material-symbols:assistant-navigation" :size="14" class="header-icon" />
      <span class="title">设计向导</span>
    </div>

    <!-- 步骤列表 -->
    <div class="wizard-steps">
      <div
        v-for="(step, index) in steps"
        :key="step.key"
        class="step-item"
        :class="{
          active: currentStep === index,
          completed: step.status === 'completed',
          error: step.status === 'error'
        }"
        @click="goToStep(index)"
      >
        <div class="step-indicator">
          <SvgIcon v-if="step.status === 'completed'" icon="material-symbols:check" :size="12" />
          <SvgIcon v-else-if="step.status === 'error'" icon="material-symbols:close" :size="12" />
          <span v-else>{{ index + 1 }}</span>
        </div>
        <div class="step-info">
          <span class="step-title">{{ step.title }}</span>
          <span v-if="step.description && currentStep === index" class="step-desc">
            {{ step.description }}
          </span>
        </div>
      </div>
    </div>

    <!-- 提交步骤说明 -->
    <div v-if="currentStepConfig.key === 'submit'" class="wizard-submit-info">
      <div class="submit-icon">
        <SvgIcon icon="material-symbols:send-outline" :size="32" />
      </div>
      <p>点击下方按钮提交流程至审批</p>
      <p class="submit-tip">提交后流程将进入审批流程，审批通过后自动发布</p>
    </div>

    <!-- 操作按钮 -->
    <div class="wizard-actions">
      <!-- 上一步 -->
      <NButton v-if="currentStep > 0" size="small" quaternary @click="handlePrev">
        <template #icon>
          <SvgIcon icon="material-symbols:chevron-left" :size="16" />
        </template>
        上一步
      </NButton>
      <div v-else class="action-placeholder"></div>

      <!-- 下一步/提交 -->
      <NButton
        v-if="currentStep < steps.length - 1"
        type="primary"
        size="small"
        :disabled="!canNext"
        @click="handleNext"
      >
        下一步
        <template #icon>
          <SvgIcon icon="material-symbols:chevron-right" :size="16" />
        </template>
      </NButton>

      <NButton v-else type="primary" size="small" :disabled="!canSubmit" @click="handleSubmit">
        <template #icon>
          <SvgIcon icon="material-symbols:send-outline" :size="14" />
        </template>
        提交审批
      </NButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.design-wizard {
  display: flex;
  flex-direction: column;
  padding: 10px 12px;
  background-color: rgb(var(--container-bg-color));
  border-top: 1px solid #e0e0e0;
}

:global(.dark) .design-wizard {
  border-top-color: #3a3a3a;
}

.wizard-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;

  .header-icon {
    color: #666;
  }

  .title {
    font-size: 13px;
    font-weight: 500;
    color: #333;
  }
}

:global(.dark) .wizard-header {
  border-bottom-color: #3a3a3a;

  .header-icon {
    color: #aaa;
  }

  .title {
    color: #ddd;
  }
}

.wizard-steps {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.step-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background-color: rgba(0, 0, 0, 0.04);
  }

  &.active {
    background-color: rgba(0, 0, 0, 0.06);

    .step-indicator {
      background-color: #666;
      color: #fff;
      border-color: #666;
    }

    .step-title {
      color: #333;
      font-weight: 500;
    }
  }

  &.completed {
    .step-indicator {
      background-color: #52c41a;
      color: #fff;
      border-color: #52c41a;
    }

    .step-title {
      color: #52c41a;
    }
  }

  &.error {
    .step-indicator {
      background-color: #f5222d;
      color: #fff;
      border-color: #f5222d;
    }

    .step-title {
      color: #f5222d;
    }
  }
}

:global(.dark) .step-item {
  &:hover {
    background-color: rgba(255, 255, 255, 0.06);
  }

  &.active {
    background-color: rgba(255, 255, 255, 0.08);

    .step-indicator {
      background-color: #888;
      border-color: #888;
    }

    .step-title {
      color: #fff;
    }
  }
}

.step-indicator {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid #d9d9d9;
  font-size: 10px;
  color: #999;
  flex-shrink: 0;
  transition: all 0.15s;
  margin-top: 1px;
}

.step-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.step-title {
  font-size: 12px;
  color: #666;
  transition: all 0.15s;
}

.step-desc {
  font-size: 11px;
  color: var(--n-text-color-3);
}

:global(.dark) .step-indicator {
  border-color: #555;
  color: #888;
}

:global(.dark) .step-title {
  color: #aaa;
}

.wizard-submit-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 12px;
  text-align: center;

  .submit-icon {
    color: #666;
    margin-bottom: 8px;
  }

  p {
    margin: 0;
    font-size: 13px;
    color: var(--n-text-color-1);
  }

  .submit-tip {
    margin-top: 4px;
    font-size: 12px;
    color: var(--n-text-color-3);
  }
}

.wizard-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;

  .action-placeholder {
    width: 60px;
  }
}

:global(.dark) .wizard-actions {
  border-top-color: #3a3a3a;
}
</style>
