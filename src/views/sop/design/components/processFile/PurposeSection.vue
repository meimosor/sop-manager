<script setup lang="ts">
/**
 * 目的章节组件
 * @description 编辑流程制订目的
 */
import { ref, watch } from 'vue';

const props = defineProps<{
  /** 目的内容 */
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
  <div class="purpose-section">
    <NInput
      v-model:value="localValue"
      type="textarea"
      placeholder="请输入流程制订目的，说明本流程的制订背景和目标..."
      :rows="4"
      :maxlength="1000"
      show-count
      @blur="handleUpdate"
    />
    <div class="section-tip">
      <SvgIcon icon="material-symbols:info-outline" :size="14" />
      <span>描述流程制订的目的和意义，帮助使用者理解流程的价值</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.purpose-section {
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
