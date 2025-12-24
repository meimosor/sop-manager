/**
 * AntV X6 v3 画布配置
 * @description 流程设计器画布基础配置，符合 X6 v3 API 规范
 */

// ==================== 类型定义 ====================

/** 修饰键类型 */
type ModifierKey = 'alt' | 'ctrl' | 'meta' | 'shift';

// ==================== 连接桩配置 ====================

/**
 * 连接桩配置
 * @description 统一管理节点四个方向的连接桩样式
 */
export const portConfig = {
  groups: {
    top: {
      position: 'top',
      attrs: {
        circle: {
          r: 4,
          magnet: true,
          stroke: '#5F95FF',
          strokeWidth: 1,
          fill: '#fff'
        }
      }
    },
    right: {
      position: 'right',
      attrs: {
        circle: {
          r: 4,
          magnet: true,
          stroke: '#5F95FF',
          strokeWidth: 1,
          fill: '#fff'
        }
      }
    },
    bottom: {
      position: 'bottom',
      attrs: {
        circle: {
          r: 4,
          magnet: true,
          stroke: '#5F95FF',
          strokeWidth: 1,
          fill: '#fff'
        }
      }
    },
    left: {
      position: 'left',
      attrs: {
        circle: {
          r: 4,
          magnet: true,
          stroke: '#5F95FF',
          strokeWidth: 1,
          fill: '#fff'
        }
      }
    }
  },
  items: [{ group: 'top' }, { group: 'right' }, { group: 'bottom' }, { group: 'left' }]
};

// ==================== 画布基础配置 ====================

/**
 * 画布交互配置
 * @description 控制节点、边的交互行为
 */
export const graphConfig = {
  interacting: {
    nodeMovable: true,
    edgeMovable: true,
    edgeLabelMovable: true,
    magnetConnectable: true
  },
  scaling: {
    min: 0.5,
    max: 2
  },
  // 启用画布拖拽平移（替代 Scroller）
  panning: {
    enabled: true,
    modifiers: ['ctrl', 'meta'] as ModifierKey[]
  }
};

/**
 * 获取网格颜色
 * @param isDark 是否为暗黑模式
 * @returns 网格颜色值
 */
export function getGridColor(isDark: boolean): string {
  return isDark ? '#3a3a3a' : '#c0c0c0';
}

/**
 * 获取网格配置
 * @param isDark 是否为暗黑模式
 * @description 点状网格，更简洁专业
 */
export function getGridConfig(isDark = false) {
  return {
    visible: true,
    type: 'dot' as const,
    size: 20,
    args: {
      color: getGridColor(isDark),
      thickness: 1
    }
  };
}

/** 默认网格配置（明亮模式） */
export const gridConfig = getGridConfig(false);

/** 背景配置 - 使用透明色，由容器控制背景 */
export const backgroundConfig = {
  color: 'transparent'
};

/**
 * 鼠标滚轮缩放配置
 * @description 按住 Ctrl 或 Meta 键滚动鼠标滚轮进行缩放
 */
export const mousewheelConfig = {
  enabled: true,
  modifiers: ['ctrl', 'meta'] as ModifierKey[],
  minScale: 0.5,
  maxScale: 2
};

// ==================== 连线配置 ====================

/**
 * 默认连线样式
 * @description 用于创建新连线时的默认样式
 */
export const defaultEdgeStyle = {
  attrs: {
    line: {
      stroke: '#5F95FF',
      strokeWidth: 2,
      targetMarker: {
        name: 'block',
        width: 12,
        height: 8
      }
    }
  },
  router: {
    name: 'manhattan',
    args: { padding: 20 }
  },
  connector: {
    name: 'rounded',
    args: { radius: 8 }
  }
};

/**
 * 连线交互配置
 * @description 控制连线的创建规则和样式
 */
export const connectingConfig = {
  router: 'manhattan',
  connector: {
    name: 'rounded',
    args: { radius: 8 }
  },
  anchor: 'center',
  connectionPoint: 'anchor',
  allowBlank: false,
  allowLoop: false,
  allowNode: true,
  allowEdge: false,
  allowMulti: true,
  highlight: true,
  snap: { radius: 20 }
};

// ==================== 高亮配置 ====================

/**
 * 高亮配置
 * @description 连线过程中的高亮效果
 */
export const highlightingConfig = {
  // 连接桩可以被连接时的高亮
  magnetAvailable: {
    name: 'stroke',
    args: {
      attrs: {
        fill: '#fff',
        stroke: '#A4DEB1',
        strokeWidth: 4
      }
    }
  },
  // 连接桩吸附连线时的高亮
  magnetAdsorbed: {
    name: 'stroke',
    args: {
      attrs: {
        fill: '#fff',
        stroke: '#31d0c6',
        strokeWidth: 4
      }
    }
  }
};

// ==================== 嵌入配置 ====================

/**
 * 嵌入配置
 * @description 用于泳道等容器节点的嵌入功能
 */
export const embeddingConfig = {
  enabled: true
};

// ==================== 小地图配置 ====================

/**
 * 小地图配置
 */
export const minimapConfig = {
  width: 200,
  height: 150,
  padding: 10,
  scalable: true,
  minScale: 0.01,
  maxScale: 16
};

// ==================== Dnd 拖拽配置 ====================

/**
 * Dnd 拖拽配置
 * @description 用于元素面板拖拽到画布
 * @note 使用 Scroller 插件时，scaled 应设为 true 以正确计算位置
 */
export const dndConfig = {
  scaled: true,
  animation: true
};
