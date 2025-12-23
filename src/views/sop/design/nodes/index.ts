/**
 * 自定义节点注册
 * @description 使用配置驱动方式批量注册SOP流程设计器自定义节点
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
  // 活动类节点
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
    width: 80,
    height: 80,
    attrs: {
      body: { fill: '#fff1f0', stroke: '#ff4d4f', strokeWidth: 2, refPoints: '0,0.5 0.5,0 1,0.5 0.5,1' },
      label: { fontSize: 12, fill: '#333' }
    },
    ports: portConfig
  },
  'sop-review': {
    inherit: 'polygon',
    width: 80,
    height: 80,
    attrs: {
      body: { fill: '#f6ffed', stroke: '#52c41a', strokeWidth: 2, refPoints: '0,0.5 0.5,0 1,0.5 0.5,1' },
      label: { fontSize: 12, fill: '#333' }
    },
    ports: portConfig
  },
  'sop-system': {
    inherit: 'rect',
    width: 80,
    height: 100,
    attrs: {
      body: { fill: '#f0f5ff', stroke: '#2f54eb', strokeWidth: 2, rx: 4, ry: 4 },
      label: { fontSize: 11, fill: '#333' }
    },
    ports: portConfig
  },
  // 角色类节点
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
  // 控制类节点
  'sop-xor': {
    inherit: 'circle',
    width: 50,
    height: 50,
    attrs: {
      body: { fill: '#fff', stroke: '#faad14', strokeWidth: 2 },
      label: { text: 'XOR', fontSize: 10, fontWeight: 'bold', fill: '#faad14' }
    },
    ports: portConfig
  },
  'sop-and': {
    inherit: 'circle',
    width: 50,
    height: 50,
    attrs: {
      body: { fill: '#fff', stroke: '#52c41a', strokeWidth: 2 },
      label: { text: 'AND', fontSize: 10, fontWeight: 'bold', fill: '#52c41a' }
    },
    ports: portConfig
  },
  'sop-or': {
    inherit: 'circle',
    width: 50,
    height: 50,
    attrs: {
      body: { fill: '#fff', stroke: '#1890ff', strokeWidth: 2 },
      label: { text: 'OR', fontSize: 10, fontWeight: 'bold', fill: '#1890ff' }
    },
    ports: portConfig
  },
  // 结构类节点
  'sop-start': {
    inherit: 'circle',
    width: 60,
    height: 60,
    attrs: {
      body: { fill: '#52c41a', stroke: '#389e0d', strokeWidth: 2 },
      label: { text: '开始', fontSize: 12, fill: '#fff' }
    },
    ports: portConfig
  },
  'sop-end': {
    inherit: 'circle',
    width: 60,
    height: 60,
    attrs: {
      body: { fill: '#ff4d4f', stroke: '#cf1322', strokeWidth: 2 },
      label: { text: '结束', fontSize: 12, fill: '#fff' }
    },
    ports: portConfig
  },
  // 标识类节点
  'sop-kcp': {
    inherit: 'circle',
    width: 30,
    height: 30,
    attrs: {
      body: { fill: '#ff4d4f', stroke: '#cf1322', strokeWidth: 1 },
      label: { text: 'K', fontSize: 12, fontWeight: 'bold', fill: '#fff' }
    },
    ports: portConfig
  },
  'sop-return-in': {
    inherit: 'circle',
    width: 30,
    height: 30,
    attrs: {
      body: { fill: '#faad14', stroke: '#d48806', strokeWidth: 1 },
      label: { text: '↓', fontSize: 16, fill: '#fff' }
    },
    ports: portConfig
  },
  'sop-return-out': {
    inherit: 'circle',
    width: 30,
    height: 30,
    attrs: {
      body: { fill: '#faad14', stroke: '#d48806', strokeWidth: 1 },
      label: { text: '↑', fontSize: 16, fill: '#fff' }
    },
    ports: portConfig
  },
  // 辅助类节点
  'sop-document': {
    inherit: 'rect',
    width: 100,
    height: 60,
    attrs: {
      body: { fill: '#f5f5f5', stroke: '#8c8c8c', strokeWidth: 1, rx: 2, ry: 2 },
      label: { fontSize: 11, fill: '#333' }
    },
    ports: portConfig
  },
  'sop-text-box': {
    inherit: 'rect',
    width: 120,
    height: 40,
    attrs: {
      body: { fill: '#fffbe6', stroke: '#ffe58f', strokeWidth: 1, rx: 2, ry: 2 },
      label: { fontSize: 11, fill: '#333' }
    },
    ports: portConfig
  },
  'sop-comment': {
    inherit: 'rect',
    width: 150,
    height: 80,
    attrs: {
      body: { fill: '#fff', stroke: '#d9d9d9', strokeWidth: 1, strokeDasharray: '3,3', rx: 2, ry: 2 },
      label: { fontSize: 11, fill: '#8c8c8c' }
    },
    ports: portConfig
  },
  'sop-phase': {
    inherit: 'rect',
    width: 30,
    height: 400,
    attrs: {
      body: { fill: '#f0f0f0', stroke: '#d9d9d9', strokeWidth: 1 },
      label: {
        fontSize: 12,
        fill: '#8c8c8c',
        textAnchor: 'middle',
        textVerticalAnchor: 'middle',
        refX: 0.5,
        refY: 0.5,
        transform: 'rotate(-90)'
      }
    }
  },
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
