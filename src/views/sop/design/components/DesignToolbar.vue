<script setup lang="ts">
/**
 * 设计器工具栏
 * @description 提供撤销/重做/缩放/保存/导出等操作
 */
import { computed, ref, watch } from 'vue';
import type { Graph } from '@antv/x6';

const props = defineProps<{
  graph: Graph | null;
  saving?: boolean;
  hasUnsavedChanges?: boolean;
  processName?: string;
}>();

const emit = defineEmits<{
  (e: 'save'): void;
  (e: 'validate'): void;
  (e: 'export', type: string): void;
}>();

// 状态
const autoSaveEnabled = ref(true);
const gridVisible = ref(true);
const zoomLevel = ref(100);

// 计算属性
const canUndo = computed(() => props.graph?.canUndo() ?? false);
const canRedo = computed(() => props.graph?.canRedo() ?? false);
const hasSelection = computed(() => (props.graph?.getSelectedCells() ?? []).length > 0);

// 缩放选项
const zoomOptions = [
  { label: '50%', value: 50 },
  { label: '75%', value: 75 },
  { label: '100%', value: 100 },
  { label: '125%', value: 125 },
  { label: '150%', value: 150 },
  { label: '200%', value: 200 }
];

// 导出选项
const exportOptions = [
  { label: '导出 PNG 图片', key: 'png' },
  { label: '导出 SVG 矢量图', key: 'svg' },
  { label: '导出 JSON 数据', key: 'json' }
];

// 方法
const handleSave = () => emit('save');
const handleUndo = () => props.graph?.undo();
const handleRedo = () => props.graph?.redo();

const handleCopy = () => {
  const cells = props.graph?.getSelectedCells() ?? [];
  if (cells.length) props.graph?.copy(cells);
};

const handlePaste = () => {
  if (!props.graph?.isClipboardEmpty()) {
    const cells = props.graph?.paste({ offset: 32 });
    props.graph?.cleanSelection();
    if (cells) props.graph?.select(cells);
  }
};

const handleDelete = () => {
  const cells = props.graph?.getSelectedCells() ?? [];
  if (cells.length) props.graph?.removeCells(cells);
};

const handleZoomIn = () => props.graph?.zoom(0.1);
const handleZoomOut = () => props.graph?.zoom(-0.1);
const handleFitView = () => props.graph?.zoomToFit({ padding: 20 });

const handleZoomChange = (value: number) => {
  props.graph?.zoomTo(value / 100);
};

const handleToggleGrid = () => {
  gridVisible.value = !gridVisible.value;
  if (gridVisible.value) {
    props.graph?.showGrid();
  } else {
    props.graph?.hideGrid();
  }
};

const handleExport = (key: string) => emit('export', key);
const handleValidate = () => emit('validate');

// 监听缩放变化
watch(
  () => props.graph,
  graph => {
    if (graph) {
      graph.on('scale', ({ sx }) => {
        zoomLevel.value = Math.round(sx * 100);
      });
    }
  },
  { immediate: true }
);
</script>

<template>
  <div class="design-toolbar">
    <!-- 左侧：流程名称 -->
    <div class="toolbar-title">
      <span class="process-name">{{ processName || '流程设计' }}</span>
    </div>

    <NDivider vertical />

    <!-- 文件操作 -->
    <div class="toolbar-group">
      <NTooltip>
        <template #trigger>
          <NButton quaternary :loading="saving" @click="handleSave">
            <template #icon>
              <icon-mdi-content-save />
            </template>
          </NButton>
        </template>
        保存 (Ctrl+S)
      </NTooltip>

      <NTooltip>
        <template #trigger>
          <NButton quaternary @click="autoSaveEnabled = !autoSaveEnabled">
            <template #icon>
              <icon-mdi-clock-outline :class="{ 'text-primary': autoSaveEnabled }" />
            </template>
          </NButton>
        </template>
        {{ autoSaveEnabled ? '自动保存已开启' : '开启自动保存' }}
      </NTooltip>

      <span v-if="hasUnsavedChanges" class="unsaved-indicator">●</span>
    </div>

    <NDivider vertical />

    <!-- 历史操作 -->
    <div class="toolbar-group">
      <NTooltip>
        <template #trigger>
          <NButton quaternary :disabled="!canUndo" @click="handleUndo">
            <template #icon>
              <icon-mdi-undo />
            </template>
          </NButton>
        </template>
        撤销 (Ctrl+Z)
      </NTooltip>

      <NTooltip>
        <template #trigger>
          <NButton quaternary :disabled="!canRedo" @click="handleRedo">
            <template #icon>
              <icon-mdi-redo />
            </template>
          </NButton>
        </template>
        重做 (Ctrl+Y)
      </NTooltip>
    </div>

    <NDivider vertical />

    <!-- 编辑操作 -->
    <div class="toolbar-group">
      <NTooltip>
        <template #trigger>
          <NButton quaternary :disabled="!hasSelection" @click="handleCopy">
            <template #icon>
              <icon-mdi-content-copy />
            </template>
          </NButton>
        </template>
        复制 (Ctrl+C)
      </NTooltip>

      <NTooltip>
        <template #trigger>
          <NButton quaternary @click="handlePaste">
            <template #icon>
              <icon-mdi-content-paste />
            </template>
          </NButton>
        </template>
        粘贴 (Ctrl+V)
      </NTooltip>

      <NTooltip>
        <template #trigger>
          <NButton quaternary :disabled="!hasSelection" @click="handleDelete">
            <template #icon>
              <icon-mdi-delete-outline />
            </template>
          </NButton>
        </template>
        删除 (Delete)
      </NTooltip>
    </div>

    <NDivider vertical />

    <!-- 缩放操作 -->
    <div class="toolbar-group">
      <NTooltip>
        <template #trigger>
          <NButton quaternary @click="handleZoomIn">
            <template #icon>
              <icon-mdi-magnify-plus />
            </template>
          </NButton>
        </template>
        放大
      </NTooltip>

      <NTooltip>
        <template #trigger>
          <NButton quaternary @click="handleZoomOut">
            <template #icon>
              <icon-mdi-magnify-minus />
            </template>
          </NButton>
        </template>
        缩小
      </NTooltip>

      <NTooltip>
        <template #trigger>
          <NButton quaternary @click="handleFitView">
            <template #icon>
              <icon-mdi-fit-to-screen />
            </template>
          </NButton>
        </template>
        适应画布
      </NTooltip>

      <NSelect
        v-model:value="zoomLevel"
        :options="zoomOptions"
        size="small"
        style="width: 90px"
        @update:value="handleZoomChange"
      />
    </div>

    <NDivider vertical />

    <!-- 视图操作 -->
    <div class="toolbar-group">
      <NTooltip>
        <template #trigger>
          <NButton quaternary @click="handleToggleGrid">
            <template #icon>
              <icon-mdi-grid :class="{ 'text-primary': gridVisible }" />
            </template>
          </NButton>
        </template>
        {{ gridVisible ? '隐藏网格' : '显示网格' }}
      </NTooltip>
    </div>

    <div class="toolbar-spacer" />

    <!-- 右侧：导出与检查 -->
    <div class="toolbar-group">
      <NDropdown :options="exportOptions" @select="handleExport">
        <NButton quaternary>
          <template #icon>
            <icon-mdi-export />
          </template>
          导出
        </NButton>
      </NDropdown>

      <NButton type="primary" ghost @click="handleValidate">
        <template #icon>
          <icon-mdi-check-circle-outline />
        </template>
        规范检查
      </NButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.design-toolbar {
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 16px;
  background-color: rgb(var(--container-bg-color));
  gap: 8px;
}

.toolbar-title {
  display: flex;
  align-items: center;

  .process-name {
    font-size: 15px;
    font-weight: 600;
    color: var(--n-text-color);
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.toolbar-spacer {
  flex: 1;
}

.unsaved-indicator {
  color: #faad14;
  font-size: 12px;
  margin-left: 4px;
}

.text-primary {
  color: var(--primary-color);
}
</style>
