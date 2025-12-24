<script setup lang="ts">
/**
 * 元素面板组件
 * @description 展示可拖拽的图形元素，按业务类型分为 6 大类
 * @version 2.0.0 - 支持多分类折叠展开、搜索过滤
 */
import { computed, ref } from 'vue';
import { type PaletteCategory, type PaletteItem, paletteConfig } from '../config/paletteConfig';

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

/** 搜索关键词 */
const searchKeyword = ref('');

/** 展开的分类（支持多个同时展开） */
const expandedCategories = ref<string[]>(paletteConfig.filter(c => !c.collapsed).map(c => c.key));

/**
 * 过滤后的分类配置
 * @description 根据搜索关键词过滤元素
 */
const filteredConfig = computed<PaletteCategory[]>(() => {
  const keyword = searchKeyword.value.trim().toLowerCase();
  if (!keyword) return paletteConfig;

  return paletteConfig
    .map(category => ({
      ...category,
      items: category.items.filter(
        item => item.name.toLowerCase().includes(keyword) || item.description.toLowerCase().includes(keyword)
      )
    }))
    .filter(category => category.items.length > 0);
});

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
 * 分类图标映射表
 */
const categoryIconMap: Record<string, string> = {
  'role-group': 'material-symbols:group-outline',
  'activity-group': 'material-symbols:play-circle-outline',
  'control-group': 'material-symbols:alt-route',
  'structure-group': 'material-symbols:view-column-outline',
  'marker-group': 'material-symbols:bookmark-outline',
  'auxiliary-group': 'material-symbols:note-outline'
};

/**
 * 元素图标映射表
 */
const iconMap: Record<string, string> = {
  // 角色类
  role: 'material-symbols:person-outline',
  'virtual-role': 'material-symbols:person-outline',
  'public-role': 'material-symbols:group-outline',
  customer: 'material-symbols:sentiment-satisfied-outline',
  // 活动类
  activity: 'material-symbols:check-box-outline-blank',
  decision: 'material-symbols:change-history',
  review: 'material-symbols:verified-outline',
  system: 'material-symbols:computer-outline',
  collaboration: 'material-symbols:select-all-outline',
  // 控制类
  xor: 'material-symbols:circle-outline',
  and: 'material-symbols:circle-outline',
  or: 'material-symbols:circle-outline',
  // 结构类
  vline: 'material-symbols:border-vertical',
  hline: 'material-symbols:border-horizontal',
  phase: 'material-symbols:chevron-right',
  'line-h': 'material-symbols:horizontal-rule',
  'line-v': 'material-symbols:vertical-align-center',
  'dashed-h': 'material-symbols:line-style',
  'dashed-v': 'material-symbols:line-style',
  end: 'material-symbols:stop-circle-outline',
  // 标识类
  kcp: 'material-symbols:warning-outline',
  'return-in': 'material-symbols:arrow-downward',
  'return-out': 'material-symbols:arrow-upward',
  interface: 'material-symbols:pentagon-outline',
  event: 'material-symbols:hexagon-outline',
  // 辅助类
  document: 'material-symbols:description-outline',
  'text-box': 'material-symbols:text-fields',
  comment: 'material-symbols:chat-bubble-outline',
  separator: 'material-symbols:more-horiz',
  term: 'material-symbols:book-outline'
};

/** 获取分类图标 */
const getCategoryIcon = (icon: string) => categoryIconMap[icon] || 'material-symbols:folder-outline';

/** 获取元素图标 */
const getIcon = (icon: string) => iconMap[icon] || 'material-symbols:circle-outline';

/** 清空搜索 */
const clearSearch = () => {
  searchKeyword.value = '';
};
</script>

<template>
  <div class="design-palette">
    <!-- 搜索框 -->
    <div class="palette-search">
      <NInput v-model:value="searchKeyword" placeholder="搜索元素..." clearable size="small" @clear="clearSearch">
        <template #prefix>
          <SvgIcon icon="material-symbols:search" class="search-icon" />
        </template>
      </NInput>
    </div>

    <!-- 元素列表 -->
    <NScrollbar class="palette-content">
      <div class="palette-inner">
        <!-- 无搜索结果提示 -->
        <div v-if="filteredConfig.length === 0" class="no-result">
          <SvgIcon icon="material-symbols:search-off" :size="32" />
          <span>未找到匹配的元素</span>
        </div>

        <!-- 分类折叠面板 -->
        <NCollapse v-else v-model:expanded-names="expandedCategories" :accordion="false">
          <NCollapseItem v-for="category in filteredConfig" :key="category.key" :name="category.key">
            <template #header>
              <div class="category-header">
                <SvgIcon :icon="getCategoryIcon(category.icon)" class="category-icon" />
                <span class="category-name">{{ category.name }}</span>
                <span class="category-count">{{ category.items.length }}</span>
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
                      <SvgIcon :icon="getIcon(item.icon)" :size="16" />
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
      </div>
    </NScrollbar>

    <!-- 底部提示 -->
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

/* 搜索框 */
.palette-search {
  padding: 8px;
  border-bottom: 1px solid #e8e8e8;

  .search-icon {
    color: #8c8c8c;
  }
}

:global(.dark) .palette-search {
  border-bottom-color: #3a3a3a;
}

/* 内容区域 */
.palette-content {
  flex: 1;
  overflow: hidden;

  :deep(.n-collapse) {
    .n-collapse-item {
      margin-top: 0;

      &:first-child {
        margin-top: 0;
      }
    }

    .n-collapse-item__header {
      padding: 8px 8px 8px 12px;
      background-color: rgba(0, 0, 0, 0.02);
      border-radius: 4px;
      margin-bottom: 0;
    }

    .n-collapse-item__header-main {
      font-size: 13px;
      font-weight: 500;
      color: #333;
    }

    .n-collapse-item__content-wrapper {
      padding-top: 0 !important;
    }

    .n-collapse-item__content-inner {
      padding: 0 !important;
    }

    .n-collapse-item-arrow {
      color: #666 !important;
    }
  }
}

:global(.dark) .palette-content {
  :deep(.n-collapse) {
    .n-collapse-item__header {
      background-color: rgba(255, 255, 255, 0.04);
    }

    .n-collapse-item__header-main {
      color: #ddd;
    }

    .n-collapse-item-arrow {
      color: #aaa !important;
    }
  }
}

.palette-inner {
  padding: 8px 6px 4px;
}

/* 无结果提示 */
.no-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #8c8c8c;
  gap: 8px;

  span {
    font-size: 12px;
  }
}

/* 分类头部 */
.category-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-left: 4px;
  width: 100%;

  .category-icon {
    font-size: 16px;
    color: #666;
  }

  .category-name {
    font-size: 13px;
    color: #333;
    font-weight: 500;
    flex: 1;
  }

  .category-count {
    font-size: 11px;
    color: #8c8c8c;
    background-color: rgba(0, 0, 0, 0.04);
    padding: 1px 6px;
    border-radius: 10px;
    margin-right: 4px;
  }
}

:global(.dark) .category-header {
  .category-icon {
    color: #aaa;
  }

  .category-name {
    color: #ddd;
  }

  .category-count {
    background-color: rgba(255, 255, 255, 0.08);
    color: #a0a0a0;
  }
}

/* 元素列表 */
.palette-items {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 4px 4px 6px;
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
  transition: all 0.15s;
  border-radius: 4px;

  :deep(.n-card__content) {
    padding: 5px 8px !important;
  }
}

.palette-item-wrapper:hover .palette-item-card {
  border-color: #999;
  background-color: rgba(0, 0, 0, 0.02);
}

:global(.dark) .palette-item-wrapper:hover .palette-item-card {
  border-color: #666;
  background-color: rgba(255, 255, 255, 0.04);
}

.palette-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-icon {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  flex-shrink: 0;
}

:global(.dark) .item-icon {
  color: #aaa;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 12px;
  font-weight: 500;
  color: #333;
  line-height: 1.4;
}

.item-desc {
  font-size: 10px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.3;
  margin-top: 1px;
}

:global(.dark) .item-name {
  color: #ddd;
}

:global(.dark) .item-desc {
  color: #888;
}

/* 底部提示 */
.palette-footer {
  padding: 6px;
  border-top: 1px solid #e8e8e8;
  text-align: center;

  .tip {
    font-size: 11px;
    color: #999;
  }
}

:global(.dark) .palette-footer {
  border-top-color: #3a3a3a;

  .tip {
    color: #888;
  }
}
</style>
