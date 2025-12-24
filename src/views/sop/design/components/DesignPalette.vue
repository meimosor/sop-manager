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
 * 图标映射表
 * @description 使用 Lucide 空心图标，风格统一、专业
 */
const iconMap: Record<string, string> = {
  // 基础图形分类
  shapes: 'lucide:shapes',
  // 活动类 - 圆角矩形
  activity: 'lucide:square',
  // 角色类
  customer: 'lucide:smile',
  role: 'lucide:user',
  'virtual-role': 'lucide:user-cog',
  'public-role': 'lucide:users',
  // 文档
  document: 'lucide:file-text',
  // 决策 - 菱形
  decision: 'lucide:diamond',
  // 分割线
  vline: 'lucide:separator-vertical',
  hline: 'lucide:separator-horizontal',
  // 控制类
  xor: 'lucide:circle-dot',
  and: 'lucide:circle-plus',
  or: 'lucide:circle-minus',
  // 阶段分隔符
  phase: 'lucide:chevron-right',
  // 标识类
  kcp: 'lucide:triangle-alert',
  'return-in': 'lucide:corner-down-left',
  'return-out': 'lucide:corner-up-right',
  // 文本框
  'text-box': 'lucide:text',
  // 接口 - 五边形
  interface: 'lucide:pentagon',
  // 事件 - 六边形
  event: 'lucide:hexagon',
  // 分隔符
  separator: 'lucide:minus',
  // 信息系统
  system: 'lucide:monitor',
  // 横线/竖线
  'line-h': 'lucide:minus',
  'line-v': 'lucide:grip-vertical',
  // 协作框
  collaboration: 'lucide:box-select'
};

const getIcon = (icon: string) => iconMap[icon] || 'lucide:circle';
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
