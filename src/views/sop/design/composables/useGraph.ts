/**
 * 画布初始化与管理
 * @description 封装 AntV X6 v3 画布的初始化、插件注册和生命周期管理
 * @version 3.1.3 - X6 v3 版本，插件从主包统一导入
 */
import { type Ref, onMounted, onUnmounted, ref, watch } from 'vue';
import { Clipboard, Dnd, Export, Graph, History, Keyboard, MiniMap, Selection, Snapline, Transform } from '@antv/x6';
import { useThemeStore } from '@/store/modules/theme';
import {
  backgroundConfig,
  connectingConfig,
  defaultEdgeStyle,
  dndConfig,
  embeddingConfig,
  getGridConfig,
  graphConfig,
  highlightingConfig,
  minimapConfig,
  mousewheelConfig
} from '../config/graphConfig';
import { registerShortcuts } from '../config/shortcutConfig';
import { registerCustomNodes } from '../nodes';

/**
 * 节点注册标记
 * @description 确保自定义节点只注册一次，避免重复注册警告
 */
let nodesRegistered = false;

/**
 * 画布管理 Composable
 * @param containerId - 画布容器 DOM ID
 * @param minimapContainerId - 小地图容器 DOM ID（可选）
 */
export function useGraph(containerId: string, minimapContainerId?: string) {
  /** 画布实例 */
  const graph = ref<Graph | null>(null) as Ref<Graph | null>;
  /** Dnd 拖拽实例 */
  const dnd = ref<Dnd | null>(null) as Ref<Dnd | null>;
  /** 画布是否就绪 */
  const isReady = ref(false);
  /** 主题 store */
  const themeStore = useThemeStore();

  /**
   * 初始化画布
   * @description 创建 Graph 实例并注册所有插件
   */
  const initGraph = () => {
    const container = document.getElementById(containerId);
    if (!container) {
      window.$message?.error(`[useGraph] Container #${containerId} not found`);
      return;
    }

    // 注册自定义节点（仅首次调用时注册）
    if (!nodesRegistered) {
      registerCustomNodes();
      nodesRegistered = true;
    }

    // 注册插件函数
    const registerPlugins = () => {
      if (!graph.value) return;

      // 框选插件
      graph.value.use(
        new Selection({
          enabled: true,
          multiple: true,
          rubberband: true,
          movable: true,
          showNodeSelectionBox: true,
          showEdgeSelectionBox: false, // 禁用默认的矩形选择框，改用自定义样式
          modifiers: 'shift'
        })
      );

      // 对齐线插件
      graph.value.use(new Snapline({ enabled: true }));

      // 图形变换插件（调整大小、旋转）
      graph.value.use(
        new Transform({
          resizing: {
            enabled: true,
            minWidth: 20,
            minHeight: 2,
            orthogonal: true,
            preserveAspectRatio: false
          },
          rotating: {
            enabled: false
          }
        })
      );

      // 快捷键插件
      graph.value.use(new Keyboard({ enabled: true, global: true }));

      // 复制粘贴插件
      graph.value.use(new Clipboard({ enabled: true }));

      // 历史记录插件
      graph.value.use(new History({ enabled: true, stackSize: 50 }));

      // 注意：暂时禁用 Scroller 插件以测试 Dnd 功能
      // 使用画布内置的 panning 代替
      // graph.value.use(new Scroller({ enabled: true, pannable: true, pageVisible: false, pageBreak: false }));

      // 导出插件
      graph.value.use(new Export());

      // 小地图插件
      if (minimapContainerId) {
        const minimapContainer = document.getElementById(minimapContainerId);
        if (minimapContainer) {
          graph.value.use(new MiniMap({ container: minimapContainer, ...minimapConfig }));
        }
      }
    };

    // 初始化 Dnd 拖拽函数
    const initDnd = () => {
      if (!graph.value) return;

      dnd.value = new Dnd({
        target: graph.value,
        ...dndConfig,
        getDragNode: node => node.clone({ keepId: true }),
        getDropNode: node => node.clone({ keepId: true })
      });
    };

    // 创建画布实例
    graph.value = new Graph({
      container,
      interacting: graphConfig.interacting,
      scaling: graphConfig.scaling,
      panning: graphConfig.panning,
      width: container.offsetWidth,
      height: container.offsetHeight,
      autoResize: true,
      grid: getGridConfig(themeStore.darkMode),
      background: backgroundConfig,
      mousewheel: mousewheelConfig,
      connecting: {
        ...connectingConfig,
        createEdge() {
          return graph.value!.createEdge({
            shape: 'edge',
            attrs: defaultEdgeStyle.attrs,
            router: defaultEdgeStyle.router,
            connector: defaultEdgeStyle.connector,
            zIndex: 0
          });
        },
        validateConnection({ sourceCell, targetCell }) {
          return sourceCell !== targetCell;
        }
      },
      highlighting: highlightingConfig,
      embedding: {
        ...embeddingConfig,
        findParent({ node }) {
          const bbox = node.getBBox();
          return this.getNodes().filter(n => {
            if (n.shape === 'sop-swimlane') {
              const targetBBox = n.getBBox();
              return targetBBox.containsRect(bbox);
            }
            return false;
          });
        }
      }
    });

    // 注册插件
    registerPlugins();

    // 初始化 Dnd 拖拽
    initDnd();

    // 注册快捷键
    registerShortcuts(graph.value);

    // 注册边选中/取消选中事件，实现沿线条轨迹高亮
    graph.value.on('edge:selected', ({ edge }) => {
      edge.attr('line/stroke', '#1890ff');
      edge.attr('line/strokeWidth', 3);
    });

    graph.value.on('edge:unselected', ({ edge }) => {
      edge.attr('line/stroke', '#5F95FF');
      edge.attr('line/strokeWidth', 2);
    });

    isReady.value = true;
  };

  /**
   * 开始拖拽节点
   * @param e - 鼠标事件
   * @param nodeConfig - 节点配置
   */
  const startDrag = (
    e: MouseEvent,
    nodeConfig: {
      shape: string;
      width: number;
      height: number;
      label?: string;
      data?: Record<string, any>;
    }
  ) => {
    // 调试日志
    console.log('[useGraph] startDrag called', { graph: Boolean(graph.value), dnd: Boolean(dnd.value), nodeConfig });

    if (!graph.value) {
      console.warn('[useGraph] startDrag: graph is null, 画布未初始化');
      return;
    }
    if (!dnd.value) {
      console.warn('[useGraph] startDrag: dnd is null, Dnd 插件未初始化');
      return;
    }

    const node = graph.value.createNode({
      shape: nodeConfig.shape,
      width: nodeConfig.width,
      height: nodeConfig.height,
      label: nodeConfig.label,
      data: nodeConfig.data
    });

    console.log('[useGraph] startDrag: starting dnd with node', node);
    dnd.value.start(node, e);
  };

  /**
   * 销毁画布
   * @description 释放画布资源
   */
  const disposeGraph = () => {
    if (graph.value) {
      graph.value.dispose();
      graph.value = null;
      dnd.value = null;
      isReady.value = false;
    }
  };

  // ==================== 缩放操作 ====================

  /** 放大 */
  const zoomIn = () => graph.value?.zoom(0.1);

  /** 缩小 */
  const zoomOut = () => graph.value?.zoom(-0.1);

  /** 缩放到指定比例 */
  const zoomTo = (scale: number) => graph.value?.zoomTo(scale);

  /** 适应画布 */
  const zoomToFit = () => graph.value?.zoomToFit({ padding: 20 });

  /** 获取当前缩放比例 */
  const getZoom = () => graph.value?.zoom() ?? 1;

  // ==================== 历史操作 ====================

  /** 撤销 */
  const undo = () => graph.value?.undo();

  /** 重做 */
  const redo = () => graph.value?.redo();

  /** 是否可撤销 */
  const canUndo = () => graph.value?.canUndo() ?? false;

  /** 是否可重做 */
  const canRedo = () => graph.value?.canRedo() ?? false;

  // ==================== 选择操作 ====================

  /** 获取选中的元素 */
  const getSelectedCells = () => graph.value?.getSelectedCells() ?? [];

  /** 清空选择 */
  const cleanSelection = () => graph.value?.cleanSelection();

  /** 全选节点 */
  const selectAll = () => {
    const nodes = graph.value?.getNodes() ?? [];
    if (nodes.length) graph.value?.select(nodes);
  };

  // ==================== 编辑操作 ====================

  /** 复制选中元素 */
  const copy = () => {
    const cells = getSelectedCells();
    if (cells.length) graph.value?.copy(cells);
  };

  /** 粘贴 */
  const paste = () => {
    if (!graph.value?.isClipboardEmpty()) {
      const cells = graph.value?.paste({ offset: 32 });
      cleanSelection();
      if (cells) graph.value?.select(cells);
    }
  };

  /** 删除选中元素 */
  const deleteSelected = () => {
    const cells = getSelectedCells();
    if (cells.length) graph.value?.removeCells(cells);
  };

  // ==================== 视图操作 ====================

  /** 显示网格 */
  const showGrid = () => graph.value?.showGrid();

  /** 隐藏网格 */
  const hideGrid = () => graph.value?.hideGrid();

  /** 居中显示内容 */
  const centerContent = () => graph.value?.centerContent();

  /** 居中显示指定元素 */
  const centerCell = (cell: any) => graph.value?.centerCell(cell);

  // ==================== 导出操作 ====================

  /**
   * 导出为 PNG
   * @param fileName - 文件名（不含扩展名）
   */
  const exportPNG = (fileName = 'flow') => {
    graph.value?.exportPNG(fileName, {
      backgroundColor: '#fff',
      padding: 20
    });
  };

  /**
   * 导出为 SVG
   * @param fileName - 文件名（不含扩展名）
   */
  const exportSVG = (fileName = 'flow') => {
    graph.value?.exportSVG(fileName);
  };

  /**
   * 导出为 JSON
   * @returns 画布 JSON 数据
   */
  const exportJSON = () => {
    return graph.value?.toJSON();
  };

  // ==================== 生命周期 ====================

  onMounted(() => {
    initGraph();
  });

  // 监听主题变化，更新网格颜色
  watch(
    () => themeStore.darkMode,
    isDark => {
      if (graph.value) {
        graph.value.drawGrid(getGridConfig(isDark));
      }
    }
  );

  onUnmounted(() => {
    disposeGraph();
  });

  return {
    graph,
    dnd,
    isReady,
    initGraph,
    disposeGraph,
    startDrag,
    // 缩放
    zoomIn,
    zoomOut,
    zoomTo,
    zoomToFit,
    getZoom,
    // 历史
    undo,
    redo,
    canUndo,
    canRedo,
    // 选择
    getSelectedCells,
    cleanSelection,
    selectAll,
    // 编辑
    copy,
    paste,
    deleteSelected,
    // 视图
    showGrid,
    hideGrid,
    centerContent,
    centerCell,
    // 导出
    exportPNG,
    exportSVG,
    exportJSON
  };
}
