<script setup lang="ts">
/**
 * 流程图预览组件
 * @description 只读模式显示流程图，支持缩放、平移
 */
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { NButton, NButtonGroup, NEmpty, NSpin } from 'naive-ui';
import { Graph } from '@antv/x6';
import SvgIcon from '@/components/custom/svg-icon.vue';

defineOptions({
  name: 'ProcessGraphPreview'
});

interface Props {
  /** 流程图 JSON 数据 */
  graphData?: string;
  /** 是否加载中 */
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  graphData: '',
  loading: false
});

// 状态
const containerRef = ref<HTMLDivElement>();
const graph = ref<Graph | null>(null);
const currentZoom = ref(100);

/** 最小/最大缩放比例 */
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.1;

/**
 * 初始化画布
 */
function initGraph() {
  if (!containerRef.value || graph.value) return;

  graph.value = new Graph({
    container: containerRef.value,
    autoResize: true,
    // 只读模式配置
    interacting: {
      nodeMovable: false,
      edgeMovable: false,
      edgeLabelMovable: false,
      arrowheadMovable: false,
      vertexMovable: false,
      vertexAddable: false,
      vertexDeletable: false
    },
    // 画布平移
    panning: {
      enabled: true,
      modifiers: []
    },
    // 鼠标滚轮缩放
    mousewheel: {
      enabled: true,
      modifiers: ['ctrl', 'meta'],
      minScale: MIN_ZOOM,
      maxScale: MAX_ZOOM
    },
    // 背景
    background: {
      color: '#f8f9fa'
    },
    // 网格
    grid: {
      visible: true,
      type: 'dot',
      size: 10,
      args: {
        color: '#e0e0e0'
      }
    }
  });

  // 监听缩放变化
  graph.value.on('scale', ({ sx }) => {
    currentZoom.value = Math.round(sx * 100);
  });
}

/**
 * 加载流程图数据
 */
function loadGraphData() {
  if (!graph.value || !props.graphData) {
    graph.value?.clearCells();
    return;
  }

  try {
    const data = JSON.parse(props.graphData);
    graph.value.fromJSON(data);
    // 自适应画布
    setTimeout(() => {
      graph.value?.zoomToFit({ padding: 20, maxScale: 1 });
      currentZoom.value = Math.round((graph.value?.zoom() || 1) * 100);
    }, 100);
  } catch (e) {
    console.error('解析流程图数据失败:', e);
    graph.value.clearCells();
  }
}

/**
 * 放大
 */
function handleZoomIn() {
  if (!graph.value) return;
  const zoom = graph.value.zoom();
  if (zoom < MAX_ZOOM) {
    graph.value.zoom(ZOOM_STEP);
    currentZoom.value = Math.round(graph.value.zoom() * 100);
  }
}

/**
 * 缩小
 */
function handleZoomOut() {
  if (!graph.value) return;
  const zoom = graph.value.zoom();
  if (zoom > MIN_ZOOM) {
    graph.value.zoom(-ZOOM_STEP);
    currentZoom.value = Math.round(graph.value.zoom() * 100);
  }
}

/**
 * 自适应
 */
function handleZoomFit() {
  if (!graph.value) return;
  graph.value.zoomToFit({ padding: 20, maxScale: 1 });
  currentZoom.value = Math.round(graph.value.zoom() * 100);
}

/**
 * 重置缩放
 */
function handleZoomReset() {
  if (!graph.value) return;
  graph.value.zoomTo(1);
  graph.value.centerContent();
  currentZoom.value = 100;
}

// 监听数据变化
watch(
  () => props.graphData,
  () => {
    loadGraphData();
  }
);

onMounted(() => {
  initGraph();
  if (props.graphData) {
    loadGraphData();
  }
});

onUnmounted(() => {
  graph.value?.dispose();
  graph.value = null;
});
</script>

<template>
  <div class="process-graph-preview h-full flex flex-col">
    <!-- 工具栏 -->
    <div class="toolbar flex items-center justify-end border-b border-gray-200 px-12px py-8px">
      <div class="flex items-center gap-8px">
        <span class="text-12px text-gray-500">{{ currentZoom }}%</span>
        <NButtonGroup size="tiny">
          <NButton :disabled="currentZoom <= MIN_ZOOM * 100" @click="handleZoomOut">
            <template #icon>
              <SvgIcon icon="ant-design:minus-outlined" />
            </template>
          </NButton>
          <NButton @click="handleZoomFit">
            <template #icon>
              <SvgIcon icon="ant-design:fullscreen-outlined" />
            </template>
          </NButton>
          <NButton @click="handleZoomReset">
            <template #icon>
              <SvgIcon icon="ant-design:reload-outlined" />
            </template>
          </NButton>
          <NButton :disabled="currentZoom >= MAX_ZOOM * 100" @click="handleZoomIn">
            <template #icon>
              <SvgIcon icon="ant-design:plus-outlined" />
            </template>
          </NButton>
        </NButtonGroup>
      </div>
    </div>

    <!-- 画布容器 -->
    <div class="canvas-wrapper relative flex-1 overflow-hidden">
      <NSpin :show="loading" class="spin-container">
        <div v-if="graphData" ref="containerRef" class="graph-container" />
        <div v-else class="empty-container">
          <NEmpty description="请选择流程查看流程图" />
        </div>
      </NSpin>
    </div>
  </div>
</template>

<style scoped lang="scss">
.process-graph-preview {
  background-color: #fff;
  border-radius: 4px;
}

.toolbar {
  background-color: #fafafa;
}

.canvas-wrapper {
  min-height: 0;
}

.spin-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;

  :deep(.n-spin-content) {
    height: 100%;
  }
}

.graph-container {
  width: 100%;
  height: 100%;
}

.empty-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
}
</style>
