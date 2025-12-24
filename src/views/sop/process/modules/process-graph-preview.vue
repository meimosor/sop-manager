<script setup lang="ts">
/**
 * 流程图预览组件
 * @description 只读模式显示流程图，支持缩放、平移
 */
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { NButton, NButtonGroup, NEmpty, NSpin } from 'naive-ui';
import { Graph } from '@antv/x6';
import SvgIcon from '@/components/custom/svg-icon.vue';
import { registerCustomNodes } from '@/views/sop/design/nodes';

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

/** 节点注册标记 */
let nodesRegistered = false;

/** 最小/最大缩放比例 */
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.1;

/** 固定端口 ID 列表 */
const FIXED_PORT_IDS = ['port-top', 'port-right', 'port-bottom', 'port-left'];

/**
 * 标准化端口 ID
 * @description 将旧数据中的动态端口 ID 转换为固定端口 ID
 */
function normalizePortId(portId: string, nodeId: string, nodes: any[]): string {
  if (FIXED_PORT_IDS.includes(portId)) return portId;

  const node = nodes.find(n => n.id === nodeId);
  if (node?.ports?.items) {
    const portIndex = node.ports.items.findIndex((p: any) => p.id === portId);
    if (portIndex >= 0 && portIndex < FIXED_PORT_IDS.length) {
      return FIXED_PORT_IDS[portIndex];
    }
  }
  return 'port-bottom';
}

/**
 * 初始化画布
 */
function initGraph() {
  if (!containerRef.value || graph.value) return;

  // 注册自定义节点（仅首次调用时注册）
  if (!nodesRegistered) {
    registerCustomNodes();
    nodesRegistered = true;
  }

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
    // 背景 - 使用透明色，由容器控制背景
    background: {
      color: 'transparent'
    },
    // 网格 - 暗黑模式下使用较暗的网格色
    grid: {
      visible: true,
      type: 'dot',
      size: 10,
      args: {
        color: 'var(--graph-grid-color, #e0e0e0)'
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
    const data = JSON.parse(props.graphData) as { nodes?: any[]; edges?: any[] };

    // 清空画布
    graph.value.clearCells();

    // 添加节点（移除旧的 ports 数据，使用节点定义中的固定端口）
    if (data.nodes?.length) {
      data.nodes.forEach(nodeData => {
        const { ports: _ports, ...nodeWithoutPorts } = nodeData;
        graph.value!.addNode(nodeWithoutPorts);
      });
    }

    // 添加连线（标准化端口 ID）
    if (data.edges?.length) {
      data.edges.forEach(edgeData => {
        if (edgeData.source?.port) {
          edgeData.source.port = normalizePortId(edgeData.source.port, edgeData.source.cell, data.nodes || []);
        }
        if (edgeData.target?.port) {
          edgeData.target.port = normalizePortId(edgeData.target.port, edgeData.target.cell, data.nodes || []);
        }
        graph.value!.addEdge(edgeData);
      });
    }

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
    // 确保画布已初始化
    if (!graph.value && containerRef.value) {
      initGraph();
    }
    loadGraphData();
  }
);

onMounted(() => {
  // 延迟初始化，确保容器已渲染
  setTimeout(() => {
    initGraph();
    if (props.graphData) {
      loadGraphData();
    }
  }, 100);
});

onUnmounted(() => {
  graph.value?.dispose();
  graph.value = null;
});
</script>

<template>
  <div class="process-graph-preview h-full flex flex-col">
    <!-- 工具栏 -->
    <div class="toolbar flex items-center justify-end border-b px-12px py-8px">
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
      <!-- Loading 遮罩层 -->
      <div v-if="loading" class="loading-overlay">
        <NSpin />
      </div>
      <!-- 画布 -->
      <div v-show="graphData" ref="containerRef" class="graph-container" />
      <!-- 空状态 -->
      <div v-show="!graphData && !loading" class="empty-container">
        <NEmpty description="请选择流程查看流程图" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.process-graph-preview {
  // 使用系统主题变量适配暗黑模式
  background-color: rgb(var(--container-bg-color));
  border-radius: 4px;
  // 定义网格颜色变量，暗黑模式下自动切换
  --graph-grid-color: #e0e0e0;
}

// 暗黑模式适配
:global(.dark) .process-graph-preview {
  --graph-grid-color: #3a3a3a;
}

.toolbar {
  // 工具栏背景适配主题
  background-color: rgb(var(--container-bg-color));
  border-color: rgb(var(--container-bg-color));
}

.canvas-wrapper {
  min-height: 0;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(var(--container-bg-color), 0.7);
  z-index: 10;
}

.graph-container {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  // 画布背景适配主题
  background-color: rgb(var(--container-bg-color));
}

.empty-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  // 空状态背景适配主题
  background-color: rgb(var(--container-bg-color));
}
</style>
