<script setup lang="ts">
/**
 * 设计向导
 * @description 引导用户完成流程设计的步骤条
 */
import { ref } from 'vue';

const emit = defineEmits<{
  (e: 'stepChange', step: number): void;
  (e: 'submit'): void;
}>();

const currentStep = ref(0);

const steps = [
  { title: '流程图', description: '绘制流程图' },
  { title: '流程文件', description: '关联文档模板' },
  { title: '流程属性', description: '设置流程属性' },
  { title: '规范检查', description: '检查流程规范' },
  { title: '提交审批', description: '提交流程审批' }
];

const handleNext = () => {
  if (currentStep.value < steps.length - 1) {
    currentStep.value += 1;
    emit('stepChange', currentStep.value);
  }
};

const handleSubmit = () => {
  emit('submit');
};

const goToStep = (step: number) => {
  currentStep.value = step;
  emit('stepChange', step);
};
</script>

<template>
  <div class="design-wizard">
    <div class="wizard-header">
      <span class="title">设计向导</span>
    </div>
    <NSteps :current="currentStep" vertical size="small" class="wizard-steps">
      <NStep v-for="(step, index) in steps" :key="index" :title="step.title" @click="goToStep(index)" />
    </NSteps>

    <div class="wizard-actions">
      <NButton v-if="currentStep < steps.length - 1" type="primary" block @click="handleNext">
        下一步
        <template #icon>
          <SvgIcon icon="material-symbols:chevron-right" />
        </template>
      </NButton>

      <NButton v-if="currentStep === steps.length - 1" type="primary" block @click="handleSubmit">
        <template #icon>
          <SvgIcon icon="material-symbols:send-outline" />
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
  padding: 12px;
  background-color: rgb(var(--container-bg-color));
  border-top: 1px solid #e0e0e0;
}

:global(.dark) .design-wizard {
  border-top-color: #3a3a3a;
}

.wizard-header {
  margin-bottom: 12px;

  .title {
    font-size: 14px;
    font-weight: 600;
  }
}

.wizard-steps {
  flex: 1;

  :deep(.n-step) {
    cursor: pointer;
  }

  :deep(.n-step-indicator) {
    margin-right: 8px;
  }

  :deep(.n-step-content__title) {
    font-size: 12px;
  }
}

.wizard-actions {
  margin-top: 12px;
}
</style>
