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
const expandedCategories = ref(['basic']);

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
 * 图标映射表 - 使用空心（outline）图标
 */
const iconMap: Record<string, string> = {
  // 基础图形分类
  shapes: 'material-symbols:shapes-outline',
  // 活动类
  activity: 'material-symbols:check-box-outline-blank',
  // 角色类
  customer: 'material-symbols:sentiment-satisfied-outline',
  role: 'material-symbols:person-outline',
  'virtual-role': 'material-symbols:person-outline',
  'public-role': 'material-symbols:group-outline',
  // 文档
  document: 'material-symbols:description-outline',
  // 决策
  decision: 'material-symbols:change-history',
  // 分割线
  vline: 'material-symbols:border-vertical',
  hline: 'material-symbols:border-horizontal',
  // 控制类
  xor: 'material-symbols:circle-outline',
  and: 'material-symbols:circle-outline',
  or: 'material-symbols:circle-outline',
  // 阶段分隔符
  phase: 'material-symbols:chevron-right',
  // 标识类
  kcp: 'material-symbols:warning-outline',
  'return-in': 'material-symbols:arrow-downward',
  'return-out': 'material-symbols:arrow-upward',
  // 文本框
  'text-box': 'material-symbols:text-fields',
  // 接口
  interface: 'material-symbols:pentagon-outline',
  // 事件
  event: 'material-symbols:hexagon-outline',
  // 分隔符
  separator: 'material-symbols:hexagon-outline',
  // 信息系统
  system: 'material-symbols:computer-outline',
  // 横线/竖线
  'line-h': 'material-symbols:horizontal-rule',
  'line-v': 'material-symbols:vertical-align-center',
  // 协作框
  collaboration: 'material-symbols:select-all-outline'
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
              class="palette-item-wrapper"
              @mousedown="handleMouseDown($event, item)"
            >
              <NCard size="small" :bordered="true" hoverable class="palette-item-card">
                <div class="palette-item">
                  <div class="item-icon">
                    <SvgIcon :icon="getIcon(item.icon)" :size="22" />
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
              </NCard>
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
  background-color: rgb(var(--container-bg-color));
}

.palette-header {
  height: 48px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid var(--n-border-color);

  .title {
    font-weight: 600;
    font-size: 15px;
  }
}

.palette-content {
  flex: 1;
  overflow: hidden;
  // 折叠框左右间距
  padding: 0 8px;

  // 覆盖折叠框默认样式
  :deep(.n-collapse) {
    // 折叠项左边距
    .n-collapse-item__header {
      padding-left: 8px;
    }
    // 分类标题字体
    .n-collapse-item__header-main {
      font-size: 13px;
      font-weight: 500;
    }
    // 折叠内容左边距
    .n-collapse-item__content-inner {
      padding-left: 8px;
    }
  }
}

.category-header {
  display: flex;
  align-items: center;
  gap: 10px;

  .category-icon {
    font-size: 18px;
  }

  span {
    font-size: 14px;
  }
}

.palette-items {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 4px 2px;
}

.palette-item-wrapper {
  cursor: grab;
  user-select: none;

  &:active {
    cursor: grabbing;
  }
}

.palette-item-card {
  pointer-events: none;
  transition: all 0.2s;

  // 更紧凑的卡片样式
  :deep(.n-card__content) {
    padding: 6px 8px !important;
  }
}

.palette-item-wrapper:hover .palette-item-card {
  border-color: var(--primary-color);
}

.palette-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-icon {
  width: 28px;
  height: 28px;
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
  font-weight: 500;
  color: var(--n-text-color);
  line-height: 1.3;
}

.item-desc {
  font-size: 11px;
  color: var(--n-text-color-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.3;
}

.palette-footer {
  padding: 10px 16px;
  border-top: 1px solid var(--n-border-color);
  text-align: center;

  .tip {
    font-size: 13px;
  }
}
</style>
