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

const handlePrev = () => {
  if (currentStep.value > 0) {
    currentStep.value -= 1;
    emit('stepChange', currentStep.value);
  }
};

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
    <NSteps :current="currentStep" size="small" class="wizard-steps">
      <NStep
        v-for="(step, index) in steps"
        :key="index"
        :title="step.title"
        :description="step.description"
        @click="goToStep(index)"
      />
    </NSteps>

    <div class="wizard-actions">
      <NButton v-if="currentStep > 0" @click="handlePrev">
        <template #icon>
          <icon-mdi-chevron-left />
        </template>
        上一步
      </NButton>

      <NButton v-if="currentStep < steps.length - 1" type="primary" @click="handleNext">
        下一步
        <template #icon>
          <icon-mdi-chevron-right />
        </template>
      </NButton>

      <NButton v-if="currentStep === steps.length - 1" type="primary" @click="handleSubmit">
        <template #icon>
          <icon-mdi-send />
        </template>
        提交审批
      </NButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.design-wizard {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 12px 24px;
  background: #fff;
  border-top: 1px solid var(--n-border-color);
}

.wizard-steps {
  flex: 1;

  :deep(.n-step) {
    cursor: pointer;
  }
}

.wizard-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}
</style>
