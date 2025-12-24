/**
 * 画布数据管理
 * @description 处理流程图数据的加载、保存和自动保存
 */
import { type Ref, ref } from 'vue';
import type { Graph } from '@antv/x6';
import { fetchGetProcessFullInfo, fetchSaveProcessGraph } from '@/service/api/sop/process';

/** 图形数据结构 */
export interface GraphData {
  nodes: any[];
  edges: any[];
}

/**
 * 端口 ID 映射表
 * @description 将旧的动态端口 ID 映射到固定端口 ID
 */
const FIXED_PORT_IDS = ['port-top', 'port-right', 'port-bottom', 'port-left'];

/**
 * 标准化端口 ID
 * @description 将旧数据中的动态端口 ID 转换为固定端口 ID
 * @param portId 原始端口 ID
 * @param nodeId 节点 ID（用于查找端口位置）
 * @param nodes 所有节点数据
 * @returns 标准化后的端口 ID
 */
function normalizePortId(portId: string, nodeId: string, nodes: any[]): string {
  // 如果已经是固定端口 ID，直接返回
  if (FIXED_PORT_IDS.includes(portId)) {
    return portId;
  }

  // 查找节点的端口信息，根据位置映射到固定 ID
  const node = nodes.find(n => n.id === nodeId);
  if (node?.ports?.items) {
    const portIndex = node.ports.items.findIndex((p: any) => p.id === portId);
    if (portIndex >= 0 && portIndex < FIXED_PORT_IDS.length) {
      return FIXED_PORT_IDS[portIndex];
    }
  }

  // 默认返回 bottom 端口
  return 'port-bottom';
}

export function useGraphData(graph: Ref<Graph | null>, processId: Ref<string>) {
  const loading = ref(false);
  const saving = ref(false);
  const lastSaveTime = ref<Date | null>(null);
  const hasUnsavedChanges = ref(false);
  /** 流程名称 */
  const processName = ref('');

  // 自动保存定时器
  let autoSaveTimer: ReturnType<typeof setInterval> | null = null;
  const AUTO_SAVE_INTERVAL = 5 * 60 * 1000; // 5分钟

  /** 加载流程图数据 */
  const loadGraphData = async () => {
    if (!graph.value || !processId.value) return;

    loading.value = true;
    try {
      const { data } = await fetchGetProcessFullInfo(processId.value);
      // 保存流程名称
      if (data?.processName) {
        processName.value = data.processName;
      }
      if (data?.graphData) {
        const graphData = JSON.parse(data.graphData) as GraphData;

        // 清空画布
        graph.value.clearCells();

        // 添加节点（不包含旧的 ports 数据，使用节点定义中的固定端口）
        if (graphData.nodes?.length) {
          graphData.nodes.forEach(nodeData => {
            // 移除旧的 ports 数据，让节点使用注册时定义的固定端口
            const { ports: _ports, ...nodeWithoutPorts } = nodeData;
            graph.value!.addNode(nodeWithoutPorts);
          });
        }

        // 添加连线（标准化端口 ID）
        if (graphData.edges?.length) {
          graphData.edges.forEach(edgeData => {
            // 标准化 source 端口 ID
            if (edgeData.source?.port) {
              edgeData.source.port = normalizePortId(edgeData.source.port, edgeData.source.cell, graphData.nodes);
            }
            // 标准化 target 端口 ID
            if (edgeData.target?.port) {
              edgeData.target.port = normalizePortId(edgeData.target.port, edgeData.target.cell, graphData.nodes);
            }
            graph.value!.addEdge(edgeData);
          });
        }

        // 居中显示
        graph.value.centerContent();
        hasUnsavedChanges.value = false;
      }
    } catch {
      window.$message?.error('加载流程图失败');
    } finally {
      loading.value = false;
    }
  };

  /** 保存流程图数据 */
  const saveGraphData = async (showMessage = true) => {
    if (!graph.value || !processId.value) return false;

    saving.value = true;
    try {
      // 获取画布数据
      const graphJson = graph.value.toJSON();

      // 转换为保存格式
      const saveData: GraphData = {
        nodes: graphJson.cells
          .filter((cell: any) => !cell.source)
          .map((node: any) => ({
            id: node.id,
            shape: node.shape,
            x: node.position?.x,
            y: node.position?.y,
            width: node.size?.width,
            height: node.size?.height,
            data: node.data,
            attrs: node.attrs,
            zIndex: node.zIndex,
            parent: node.parent
          })),
        edges: graphJson.cells
          .filter((cell: any) => cell.source)
          .map((edge: any) => ({
            id: edge.id,
            shape: edge.shape,
            source: edge.source,
            target: edge.target,
            data: edge.data,
            attrs: edge.attrs,
            vertices: edge.vertices,
            router: edge.router,
            connector: edge.connector
          }))
      };

      await fetchSaveProcessGraph(processId.value, JSON.stringify(saveData));

      lastSaveTime.value = new Date();
      hasUnsavedChanges.value = false;

      if (showMessage) {
        window.$message?.success('保存成功');
      }
      return true;
    } catch {
      if (showMessage) {
        window.$message?.error('保存失败');
      }
      return false;
    } finally {
      saving.value = false;
    }
  };

  /** 启动自动保存 */
  const startAutoSave = () => {
    if (autoSaveTimer) return;

    autoSaveTimer = setInterval(() => {
      if (hasUnsavedChanges.value) {
        saveGraphData(false);
      }
    }, AUTO_SAVE_INTERVAL);
  };

  /** 停止自动保存 */
  const stopAutoSave = () => {
    if (autoSaveTimer) {
      clearInterval(autoSaveTimer);
      autoSaveTimer = null;
    }
  };

  /** 监听画布变化 */
  const watchGraphChanges = () => {
    if (!graph.value) return;

    const events = [
      'node:added',
      'node:removed',
      'node:changed',
      'edge:added',
      'edge:removed',
      'edge:changed',
      'node:moved',
      'node:resized'
    ];

    events.forEach(event => {
      graph.value!.on(event, () => {
        hasUnsavedChanges.value = true;
      });
    });
  };

  /** 导出为JSON */
  const exportToJson = () => {
    if (!graph.value) return null;
    return graph.value.toJSON();
  };

  /** 从JSON导入 */
  const importFromJson = (jsonData: any) => {
    if (!graph.value) return;

    graph.value.clearCells();
    graph.value.fromJSON(jsonData);
    graph.value.centerContent();
    hasUnsavedChanges.value = true;
  };

  return {
    loading,
    saving,
    lastSaveTime,
    hasUnsavedChanges,
    processName,
    loadGraphData,
    saveGraphData,
    startAutoSave,
    stopAutoSave,
    watchGraphChanges,
    exportToJson,
    importFromJson
  };
}
