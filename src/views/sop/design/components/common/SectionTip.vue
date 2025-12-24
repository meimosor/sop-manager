<script setup lang="ts">
/**
 * 章节提示组件
 * @description 统一的提示信息展示
 */
defineProps<{
  /** 提示文本 */
  text: string;
  /** 图标名称 */
  icon?: string;
}>();
</script>

<template>
  <div class="section-tip">
    <SvgIcon :icon="icon || 'material-symbols:info-outline'" :size="14" />
    <span>{{ text }}</span>
  </div>
</template>

<style scoped lang="scss">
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
