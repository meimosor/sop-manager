<script setup lang="ts">
/**
 * 元素面板组件
 * @description 展示可拖拽的图形元素，使用 X6 官方 Dnd 插件实现拖拽
 */
import { ref } from 'vue';
import { type PaletteItem, paletteConfig } from '../config/paletteConfig';

/** Props 定义 */
const props = defineProps<{
  /** 开始拖拽的回调函数 */
  onStartDrag: (
    e: MouseEvent,
    nodeConfig: {
      shape: string;
      width: number;
      height: number;
      label?: string;
      data?: Record<string, any>;
    }
  ) => void;
}>();

/** 展开的分类 */
const expandedCategories = ref(['role', 'activity', 'control']);

/**
 * 处理鼠标按下事件
 * @description 使用 Dnd 插件开始拖拽
 */
const handleMouseDown = (e: MouseEvent, item: PaletteItem) => {
  props.onStartDrag(e, {
    shape: item.type,
    width: item.defaultWidth,
    height: item.defaultHeight,
    label: item.name,
    data: {
      label: item.name,
      ...item.defaultData
    }
  });
};

/**
 * 图标映射表
 */
const iconMap: Record<string, string> = {
  user: 'mdi-account',
  'play-circle': 'mdi-play-circle',
  control: 'mdi-tune',
  layout: 'mdi-view-dashboard',
  flag: 'mdi-flag',
  tool: 'mdi-tools',
  'user-outlined': 'mdi-account-outline',
  smile: 'mdi-emoticon-happy',
  border: 'mdi-checkbox-blank-outline',
  'question-circle': 'mdi-help-circle',
  'check-circle': 'mdi-check-circle',
  database: 'mdi-database',
  'close-circle': 'mdi-close-circle',
  'plus-circle': 'mdi-plus-circle',
  'minus-circle': 'mdi-minus-circle',
  stop: 'mdi-stop-circle',
  'column-width': 'mdi-arrow-split-vertical',
  warning: 'mdi-alert',
  'arrow-down': 'mdi-arrow-down',
  'arrow-up': 'mdi-arrow-up',
  'file-text': 'mdi-file-document',
  'font-size': 'mdi-format-text',
  message: 'mdi-message-text'
};

const getIcon = (icon: string) => iconMap[icon] || 'mdi-circle';
</script>

<template>
  <div class="design-palette">
    <div class="palette-header">
      <span class="title">元素库</span>
    </div>
    <NScrollbar class="palette-content">
      <NCollapse v-model:expanded-names="expandedCategories" accordion>
        <NCollapseItem v-for="category in paletteConfig" :key="category.key" :name="category.key">
          <template #header>
            <div class="category-header">
              <SvgIcon :icon="getIcon(category.icon)" class="category-icon" />
              <span>{{ category.name }}</span>
            </div>
          </template>
          <div class="palette-items">
            <div
              v-for="item in category.items"
              :key="item.type"
              class="palette-item"
              @mousedown="handleMouseDown($event, item)"
            >
              <div class="item-icon">
                <SvgIcon :icon="getIcon(item.icon)" :size="20" />
              </div>
              <div class="item-info">
                <div class="item-name">{{ item.name }}</div>
                <NTooltip>
                  <template #trigger>
                    <div class="item-desc">{{ item.description }}</div>
                  </template>
                  {{ item.description }}
                </NTooltip>
              </div>
            </div>
          </div>
        </NCollapseItem>
      </NCollapse>
    </NScrollbar>
    <div class="palette-footer">
      <NText depth="3" class="tip">拖拽元素到画布</NText>
    </div>
  </div>
</template>

<style scoped lang="scss">
.design-palette {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-right: 1px solid var(--n-border-color);
}
.palette-header {
  height: 48px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid var(--n-border-color);
  .title {
    font-weight: 500;
    font-size: 14px;
  }
}
.palette-content {
  flex: 1;
  overflow: hidden;
}
.category-header {
  display: flex;
  align-items: center;
  gap: 8px;
  .category-icon {
    font-size: 16px;
  }
}
.palette-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
}
.palette-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border: 1px solid var(--n-border-color);
  border-radius: 4px;
  cursor: grab;
  transition: all 0.2s;
  user-select: none;
  &:hover {
    border-color: var(--primary-color);
    background-color: var(--primary-color-hover);
  }
  &:active {
    cursor: grabbing;
  }
}
.item-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--n-color-target);
  border-radius: 4px;
}
.item-info {
  flex: 1;
  overflow: hidden;
}
.item-name {
  font-size: 13px;
  color: var(--n-text-color);
}
.item-desc {
  font-size: 11px;
  color: var(--n-text-color-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.palette-footer {
  padding: 8px 16px;
  border-top: 1px solid var(--n-border-color);
  text-align: center;
  .tip {
    font-size: 12px;
  }
}
</style>
