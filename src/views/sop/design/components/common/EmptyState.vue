<script setup lang="ts">
/**
 * 空状态组件
 * @description 统一的空状态展示
 */
import { computed } from 'vue';
import { withOpacity } from './theme';

const props = withDefaults(
  defineProps<{
    /** 图标名称 */
    icon?: string;
    /** 主题色 */
    color?: string;
    /** 主文本 */
    text?: string;
    /** 提示文本 */
    hint?: string;
  }>(),
  {
    icon: 'material-symbols:inbox-outline',
    color: '#8c8c8c',
    text: '暂无数据',
    hint: '点击下方按钮添加'
  }
);

/** 图标样式 */
const iconStyle = computed(() => ({
  backgroundColor: withOpacity(props.color),
  color: props.color
}));
</script>

<template>
  <div class="empty-state">
    <div class="empty-icon" :style="iconStyle">
      <SvgIcon :icon="icon" :size="32" />
    </div>
    <span class="empty-text">{{ text }}</span>
    <span class="empty-hint">{{ hint }}</span>
    <slot />
  </div>
</template>

<style scoped lang="scss">
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  margin-bottom: 12px;
  background-color: var(--n-color-modal);
  border-radius: 8px;
  border: 1px dashed var(--n-border-color);
}

.empty-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.empty-text {
  font-size: 14px;
  color: var(--n-text-color-2);
  margin-bottom: 4px;
}

.empty-hint {
  font-size: 12px;
  color: var(--n-text-color-3);
}
</style>
