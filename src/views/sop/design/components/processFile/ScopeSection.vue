<script setup lang="ts">
/**
 * 适用范围章节组件
 * @description 编辑流程适用范围
 */
import { ref, watch } from 'vue';

const props = defineProps<{
  /** 适用范围内容 */
  value: string;
}>();

const emit = defineEmits<{
  (e: 'update', value: string): void;
}>();

/** 本地值 */
const localValue = ref('');

/** 监听外部值变化 */
watch(
  () => props.value,
  val => {
    localValue.value = val || '';
  },
  { immediate: true }
);

/** 更新值 */
const handleUpdate = () => {
  emit('update', localValue.value);
};
</script>

<template>
  <div class="scope-section">
    <NInput
      v-model:value="localValue"
      type="textarea"
      placeholder="请输入流程适用范围，明确本流程适用的业务场景、部门或产品..."
      :rows="3"
      :maxlength="500"
      show-count
      @blur="handleUpdate"
    />
    <div class="section-tip">
      <SvgIcon icon="material-symbols:info-outline" :size="14" />
      <span>明确流程的适用边界，避免流程被错误使用</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.scope-section {
  .section-tip {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    font-size: 12px;
    color: var(--n-text-color-3);
  }
}
</style>
