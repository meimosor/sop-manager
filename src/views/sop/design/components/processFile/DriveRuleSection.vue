<script setup lang="ts">
/**
 * 流程驱动规则章节组件
 * @description 配置流程的驱动类型、频率和提醒人
 */
import { computed, ref, watch } from 'vue';
import { type DriveRule, driveTypeOptions, timeUnitOptions } from './types';

const props = defineProps<{
  /** 驱动规则数据 */
  value: DriveRule;
}>();

const emit = defineEmits<{
  (e: 'update', value: DriveRule): void;
}>();

/** 本地数据 */
const localData = ref<DriveRule>({ type: 'event' });

/** 监听外部值变化 */
watch(
  () => props.value,
  val => {
    localData.value = val ? { ...val } : { type: 'event' };
  },
  { immediate: true, deep: true }
);

/** 是否显示时间配置 */
const showTimeConfig = computed(() => {
  return localData.value.type === 'time' || localData.value.type === 'both';
});

/** 是否显示事件配置 */
const showEventConfig = computed(() => {
  return localData.value.type === 'event' || localData.value.type === 'both';
});

/** 更新数据 */
const handleUpdate = () => {
  emit('update', { ...localData.value });
};

/** 更新驱动类型 */
const updateType = (type: 'event' | 'time' | 'both') => {
  localData.value.type = type;
  // 清理不需要的字段
  if (type === 'event') {
    delete localData.value.timeUnit;
    delete localData.value.frequency;
  } else if (type === 'time') {
    delete localData.value.eventDesc;
  }
  handleUpdate();
};
</script>

<template>
  <div class="drive-rule-section">
    <!-- 驱动类型选择 -->
    <NFormItem label="驱动类型" :show-feedback="false">
      <NRadioGroup :value="localData.type" @update:value="updateType">
        <NSpace>
          <NRadio v-for="opt in driveTypeOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </NRadio>
        </NSpace>
      </NRadioGroup>
    </NFormItem>

    <!-- 事件描述（事件驱动时显示） -->
    <NFormItem v-if="showEventConfig" label="驱动事件" :show-feedback="false">
      <NInput
        v-model:value="localData.eventDesc"
        placeholder="请描述触发流程的事件，如：收到客户订单"
        @blur="handleUpdate"
      />
    </NFormItem>

    <!-- 时间配置（时间驱动时显示） -->
    <template v-if="showTimeConfig">
      <NFormItem label="执行频率" :show-feedback="false">
        <NSpace>
          <span>每</span>
          <NInputNumber
            v-model:value="localData.frequency"
            :min="1"
            :max="365"
            placeholder="1"
            style="width: 80px"
            @blur="handleUpdate"
          />
          <NSelect
            v-model:value="localData.timeUnit"
            :options="timeUnitOptions"
            placeholder="选择单位"
            style="width: 100px"
            @update:value="handleUpdate"
          />
          <span>执行一次</span>
        </NSpace>
      </NFormItem>
    </template>

    <!-- 提示信息 -->
    <div class="section-tip">
      <SvgIcon icon="material-symbols:info-outline" :size="14" />
      <span>
        <template v-if="localData.type === 'event'">事件驱动：当特定事件发生时触发流程执行</template>
        <template v-else-if="localData.type === 'time'">时间驱动：按固定周期定时执行流程</template>
        <template v-else>混合驱动：事件触发或定时执行，满足任一条件即启动</template>
      </span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.drive-rule-section {
  :deep(.n-form-item) {
    margin-bottom: 12px;

    &:last-of-type {
      margin-bottom: 0;
    }

    .n-form-item-label {
      font-size: 13px;
      padding-bottom: 4px;
    }
  }

  .section-tip {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin-top: 12px;
    padding: 8px 12px;
    font-size: 12px;
    color: var(--n-text-color-3);
    background-color: var(--n-color-modal);
    border-radius: 4px;
  }
}
</style>
