<script setup lang="ts">
/**
 * 属性面板头部组件
 * @description 显示选中元素的基本信息和类型图标
 */
import { computed } from 'vue';
import { getNodeConfigByType } from '../../config/paletteConfig';
import { themeColors } from '../common/theme';
import { getElementCategory } from './types';

const props = defineProps<{
  shape: string;
  label: string;
}>();

const nodeConfig = computed(() => getNodeConfigByType(props.shape));
const category = computed(() => getElementCategory(props.shape));

const categoryConfig: Record<string, { name: string; color: string; icon: string }> = {
  role: { name: '角色类', color: themeColors.warning, icon: 'material-symbols:person-outline' },
  activity: { name: '活动类', color: themeColors.primary, icon: 'material-symbols:task-outline' },
  control: { name: '控制类', color: themeColors.success, icon: 'material-symbols:alt-route' },
  structure: { name: '结构类', color: '#8c8c8c', icon: 'material-symbols:view-column-outline' },
  marker: { name: '标识类', color: themeColors.magenta, icon: 'material-symbols:bookmark-outline' },
  auxiliary: { name: '辅助类', color: themeColors.purple, icon: 'material-symbols:widgets-outline' }
};

const currentCategory = computed(
  () => categoryConfig[category.value] || { name: '未知', color: '#8c8c8c', icon: 'material-symbols:help-outline' }
);
</script>

<template>
  <div class="property-header">
    <!-- 左侧：图标 + 名称 -->
    <div class="header-left">
      <div class="header-icon" :style="{ backgroundColor: currentCategory.color + '15', color: currentCategory.color }">
        <SvgIcon :icon="currentCategory.icon" :size="20" />
      </div>
      <span class="element-name">{{ label || nodeConfig?.name || '未命名元素' }}</span>
    </div>
    <!-- 右侧：分类标签 + 类型 -->
    <div class="header-right">
      <NTag :color="{ color: currentCategory.color, textColor: '#fff' }" size="small" round>
        {{ currentCategory.name }}
      </NTag>
      <span class="element-type">{{ nodeConfig?.name || shape }}</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.property-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: linear-gradient(135deg, #fafbfc 0%, #f5f7fa 100%);
  border-bottom: 1px solid var(--n-border-color);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.header-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.element-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--n-text-color-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.element-type {
  font-size: 12px;
  color: var(--n-text-color-3);
  padding: 2px 8px;
  background-color: var(--n-color);
  border-radius: 4px;
  border: 1px solid var(--n-border-color);
}

:global(.dark) .property-header {
  background: linear-gradient(135deg, #1a1a1a 0%, #141414 100%);
}
</style>
