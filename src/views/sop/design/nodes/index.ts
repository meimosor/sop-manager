/**
 * 自定义节点注册
 * @description 使用配置驱动方式批量注册SOP流程设计器自定义节点
 * @version 2.0.0 - 新增评审、流程结束、注释框、术语节点
 */
import { Graph } from '@antv/x6';
import { portConfig } from '../config/graphConfig';

/** 节点配置类型 */
interface NodeConfig {
  inherit: string;
  width: number;
  height: number;
  attrs: {
    body: Record<string, any>;
    label: Record<string, any>;
  };
  ports?: typeof portConfig;
}

/** 节点配置映射 */
const nodeConfigs: Record<string, NodeConfig> = {
  // ==================== 角色类节点 ====================
  'sop-role': {
    inherit: 'rect',
    width: 100,
    height: 40,
    attrs: {
      body: { fill: '#fff7e6', stroke: '#fa8c16', strokeWidth: 2, rx: 4, ry: 4 },
      label: { fontSize: 12, fill: '#333' }
    },
    ports: portConfig
  },
  'sop-virtual-role': {
    inherit: 'rect',
    width: 100,
    height: 40,
    attrs: {
      body: { fill: '#fff', stroke: '#fa8c16', strokeWidth: 2, strokeDasharray: '5,3', rx: 4, ry: 4 },
      label: { fontSize: 12, fill: '#333' }
    },
    ports: portConfig
  },
  'sop-public-role': {
    inherit: 'rect',
    width: 100,
    height: 40,
    attrs: {
      body: { fill: '#f9f0ff', stroke: '#722ed1', strokeWidth: 2, rx: 4, ry: 4 },
      label: { fontSize: 12, fill: '#333' }
    },
    ports: portConfig
  },
  'sop-customer': {
    inherit: 'rect',
    width: 100,
    height: 40,
    attrs: {
      body: { fill: '#e6fffb', stroke: '#13c2c2', strokeWidth: 2, rx: 4, ry: 4 },
      label: { fontSize: 12, fill: '#333' }
    },
    ports: portConfig
  },

  // ==================== 活动类节点 ====================
  'sop-activity': {
    inherit: 'rect',
    width: 120,
    height: 60,
    attrs: {
      body: { fill: '#e6f7ff', stroke: '#1890ff', strokeWidth: 2, rx: 8, ry: 8 },
      label: { fontSize: 12, fill: '#333', textWrap: { width: -10, height: -10, ellipsis: true } }
    },
    ports: portConfig
  },
  'sop-decision': {
    inherit: 'polygon',
    width: 60,
    height: 60,
    attrs: {
      body: { fill: '#ff4d4f', stroke: '#cf1322', strokeWidth: 2, refPoints: '0.5,0 1,0.5 0.5,1 0,0.5' },
      label: { fontSize: 12, fill: '#fff' }
    },
    ports: portConfig
  },
  /** 评审节点 - 绿色菱形【新增】 */
  'sop-review': {
    inherit: 'polygon',
    width: 60,
    height: 60,
    attrs: {
      body: { fill: '#52c41a', stroke: '#389e0d', strokeWidth: 2, refPoints: '0.5,0 1,0.5 0.5,1 0,0.5' },
      label: { fontSize: 12, fill: '#fff' }
    },
    ports: portConfig
  },
  'sop-system': {
    inherit: 'rect',
    width: 100,
    height: 60,
    attrs: {
      body: { fill: '#f0f5ff', stroke: '#2f54eb', strokeWidth: 2, rx: 4, ry: 4 },
      label: { fontSize: 11, fill: '#333' }
    },
    ports: portConfig
  },
  'sop-collaboration': {
    inherit: 'rect',
    width: 200,
    height: 150,
    attrs: {
      body: {
        fill: 'rgba(24, 144, 255, 0.05)',
        stroke: '#1890ff',
        strokeWidth: 2,
        strokeDasharray: '8,4',
        rx: 8,
        ry: 8
      },
      label: { fontSize: 12, fill: '#1890ff', refX: 10, refY: 10, textAnchor: 'start', textVerticalAnchor: 'top' }
    }
  },

  // ==================== 控制类节点 ====================
  'sop-xor': {
    inherit: 'circle',
    width: 40,
    height: 40,
    attrs: {
      body: { fill: '#fff', stroke: '#faad14', strokeWidth: 2 },
      label: { text: 'XOR', fontSize: 9, fontWeight: 'bold', fill: '#faad14' }
    },
    ports: portConfig
  },
  'sop-and': {
    inherit: 'circle',
    width: 40,
    height: 40,
    attrs: {
      body: { fill: '#fff', stroke: '#52c41a', strokeWidth: 2 },
      label: { text: 'AND', fontSize: 9, fontWeight: 'bold', fill: '#52c41a' }
    },
    ports: portConfig
  },
  'sop-or': {
    inherit: 'circle',
    width: 40,
    height: 40,
    attrs: {
      body: { fill: '#fff', stroke: '#1890ff', strokeWidth: 2 },
      label: { text: 'OR', fontSize: 9, fontWeight: 'bold', fill: '#1890ff' }
    },
    ports: portConfig
  },

  // ==================== 结构类节点 ====================
  'sop-vline': {
    inherit: 'rect',
    width: 4,
    height: 200,
    attrs: {
      body: { fill: '#d9d9d9', stroke: 'none' },
      label: { fontSize: 0 }
    }
  },
  'sop-hline': {
    inherit: 'rect',
    width: 200,
    height: 4,
    attrs: {
      body: { fill: '#d9d9d9', stroke: 'none' },
      label: { fontSize: 0 }
    }
  },
  'sop-phase': {
    inherit: 'polygon',
    width: 30,
    height: 30,
    attrs: {
      body: { fill: '#fff', stroke: '#8c8c8c', strokeWidth: 1, refPoints: '0,0 1,0.5 0,1' },
      label: { fontSize: 0 }
    },
    ports: portConfig
  },
  'sop-line-h': {
    inherit: 'rect',
    width: 100,
    height: 2,
    attrs: {
      body: { fill: '#595959', stroke: 'none' },
      label: { fontSize: 0 }
    }
  },
  'sop-line-v': {
    inherit: 'rect',
    width: 2,
    height: 100,
    attrs: {
      body: { fill: '#595959', stroke: 'none' },
      label: { fontSize: 0 }
    }
  },
  'sop-dashed-h': {
    inherit: 'rect',
    width: 100,
    height: 2,
    attrs: {
      body: { fill: 'none', stroke: '#595959', strokeWidth: 2, strokeDasharray: '6,4' },
      label: { fontSize: 0 }
    }
  },
  'sop-dashed-v': {
    inherit: 'rect',
    width: 2,
    height: 100,
    attrs: {
      body: { fill: 'none', stroke: '#595959', strokeWidth: 2, strokeDasharray: '6,4' },
      label: { fontSize: 0 }
    }
  },
  /** 流程结束节点【新增】 */
  'sop-end': {
    inherit: 'rect',
    width: 80,
    height: 40,
    attrs: {
      body: { fill: '#fff1f0', stroke: '#ff4d4f', strokeWidth: 2, rx: 20, ry: 20 },
      label: { text: '结束', fontSize: 12, fill: '#cf1322' }
    },
    ports: portConfig
  },

  // ==================== 标识类节点 ====================
  'sop-kcp': {
    inherit: 'polygon',
    width: 30,
    height: 30,
    attrs: {
      body: { fill: '#ff4d4f', stroke: '#cf1322', strokeWidth: 1, refPoints: '0.5,0 1,1 0,1' },
      label: { text: 'K', fontSize: 10, fontWeight: 'bold', fill: '#fff', refY: 0.6 }
    },
    ports: portConfig
  },
  'sop-return-in': {
    inherit: 'polygon',
    width: 30,
    height: 30,
    attrs: {
      body: { fill: '#52c41a', stroke: '#389e0d', strokeWidth: 1, refPoints: '0,0 1,0 0.5,1' },
      label: { fontSize: 0 }
    },
    ports: portConfig
  },
  'sop-return-out': {
    inherit: 'polygon',
    width: 30,
    height: 30,
    attrs: {
      body: { fill: '#52c41a', stroke: '#389e0d', strokeWidth: 1, refPoints: '0.5,0 1,1 0,1' },
      label: { fontSize: 0 }
    },
    ports: portConfig
  },
  'sop-interface': {
    inherit: 'polygon',
    width: 60,
    height: 60,
    attrs: {
      body: { fill: '#f0f5ff', stroke: '#597ef7', strokeWidth: 2, refPoints: '0.5,0 1,0.38 0.81,1 0.19,1 0,0.38' },
      label: { fontSize: 10, fill: '#333' }
    },
    ports: portConfig
  },
  'sop-event': {
    inherit: 'polygon',
    width: 60,
    height: 60,
    attrs: {
      body: {
        fill: '#fff0f6',
        stroke: '#eb2f96',
        strokeWidth: 2,
        refPoints: '0.25,0 0.75,0 1,0.5 0.75,1 0.25,1 0,0.5'
      },
      label: { fontSize: 10, fill: '#333' }
    },
    ports: portConfig
  },

  // ==================== 辅助类节点 ====================
  'sop-document': {
    inherit: 'rect',
    width: 100,
    height: 60,
    attrs: {
      body: { fill: '#fffbe6', stroke: '#faad14', strokeWidth: 2, rx: 2, ry: 2 },
      label: { fontSize: 11, fill: '#333' }
    },
    ports: portConfig
  },
  'sop-text-box': {
    inherit: 'rect',
    width: 120,
    height: 40,
    attrs: {
      body: { fill: '#e6f7ff', stroke: '#91d5ff', strokeWidth: 1, rx: 2, ry: 2 },
      label: { fontSize: 11, fill: '#333' }
    },
    ports: portConfig
  },
  /** 注释框【新增】- 虚线边矩形 */
  'sop-comment': {
    inherit: 'rect',
    width: 120,
    height: 60,
    attrs: {
      body: { fill: '#fafafa', stroke: '#8c8c8c', strokeWidth: 1, strokeDasharray: '4,3', rx: 2, ry: 2 },
      label: { fontSize: 11, fill: '#595959' }
    },
    ports: portConfig
  },
  'sop-separator': {
    inherit: 'polygon',
    width: 60,
    height: 60,
    attrs: {
      body: {
        fill: '#f6ffed',
        stroke: '#b7eb8f',
        strokeWidth: 2,
        refPoints: '0.25,0 0.75,0 1,0.5 0.75,1 0.25,1 0,0.5'
      },
      label: { fontSize: 10, fill: '#333' }
    },
    ports: portConfig
  },
  /** 术语节点【新增】 */
  'sop-term': {
    inherit: 'rect',
    width: 100,
    height: 40,
    attrs: {
      body: { fill: '#f0f5ff', stroke: '#adc6ff', strokeWidth: 2, rx: 4, ry: 4 },
      label: { fontSize: 11, fill: '#2f54eb' }
    },
    ports: portConfig
  },

  // ==================== 泳道（保留） ====================
  'sop-swimlane': {
    inherit: 'rect',
    width: 800,
    height: 200,
    attrs: {
      body: { fill: '#fafafa', stroke: '#1890ff', strokeWidth: 2 },
      label: { fontSize: 14, fill: '#1890ff', refX: 20, refY: 20, textAnchor: 'start', textVerticalAnchor: 'top' }
    }
  }
};

/** 批量注册自定义节点 */
export function registerCustomNodes() {
  Object.entries(nodeConfigs).forEach(([name, config]) => {
    Graph.registerNode(name, config, true);
  });
}
