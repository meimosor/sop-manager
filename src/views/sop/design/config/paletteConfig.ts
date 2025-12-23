/**
 * 元素面板配置
 * @description 定义可拖拽到画布的元素分类和配置
 */

/** 元素项配置 */
export interface PaletteItem {
  type: string;
  name: string;
  icon: string;
  description: string;
  defaultWidth: number;
  defaultHeight: number;
  defaultData?: Record<string, any>;
}

/** 元素分类配置 */
export interface PaletteCategory {
  key: string;
  name: string;
  icon: string;
  items: PaletteItem[];
}

/** 元素面板配置 */
export const paletteConfig: PaletteCategory[] = [
  {
    key: 'role',
    name: '角色类元素',
    icon: 'user',
    items: [
      {
        type: 'sop-role',
        name: '角色',
        icon: 'user',
        description: '执行活动的流程角色',
        defaultWidth: 100,
        defaultHeight: 40,
        defaultData: { roleType: 'normal' }
      },
      {
        type: 'sop-virtual-role',
        name: '虚拟角色',
        icon: 'user-outlined',
        description: '不需要映射到岗位的角色',
        defaultWidth: 100,
        defaultHeight: 40,
        defaultData: { roleType: 'virtual' }
      },
      {
        type: 'sop-customer',
        name: '客户',
        icon: 'smile',
        description: '流程服务的客户',
        defaultWidth: 100,
        defaultHeight: 40,
        defaultData: { roleType: 'customer' }
      }
    ]
  },
  {
    key: 'activity',
    name: '活动类元素',
    icon: 'play-circle',
    items: [
      {
        type: 'sop-activity',
        name: '活动',
        icon: 'border',
        description: '流程的执行活动',
        defaultWidth: 120,
        defaultHeight: 60,
        defaultData: { activityType: 'task' }
      },
      {
        type: 'sop-decision',
        name: '决策',
        icon: 'question-circle',
        description: '审批或审核活动',
        defaultWidth: 80,
        defaultHeight: 80,
        defaultData: { activityType: 'decision' }
      },
      {
        type: 'sop-review',
        name: '评审',
        icon: 'check-circle',
        description: '评审节点',
        defaultWidth: 80,
        defaultHeight: 80,
        defaultData: { activityType: 'review' }
      },
      {
        type: 'sop-system',
        name: '信息系统',
        icon: 'database',
        description: '由信息系统实现的活动',
        defaultWidth: 80,
        defaultHeight: 100,
        defaultData: { activityType: 'system' }
      }
    ]
  },
  {
    key: 'control',
    name: '控制类元素',
    icon: 'control',
    items: [
      {
        type: 'sop-xor',
        name: 'XOR',
        icon: 'close-circle',
        description: '多选一控制',
        defaultWidth: 50,
        defaultHeight: 50
      },
      {
        type: 'sop-and',
        name: 'AND',
        icon: 'plus-circle',
        description: '并行控制',
        defaultWidth: 50,
        defaultHeight: 50
      },
      {
        type: 'sop-or',
        name: 'OR',
        icon: 'minus-circle',
        description: '多选多控制',
        defaultWidth: 50,
        defaultHeight: 50
      }
    ]
  },
  {
    key: 'structure',
    name: '流程结构元素',
    icon: 'layout',
    items: [
      {
        type: 'sop-start',
        name: '开始',
        icon: 'play-circle',
        description: '流程开始节点',
        defaultWidth: 60,
        defaultHeight: 60
      },
      {
        type: 'sop-end',
        name: '结束',
        icon: 'stop',
        description: '流程结束节点',
        defaultWidth: 60,
        defaultHeight: 60
      },
      {
        type: 'sop-phase',
        name: '阶段分隔',
        icon: 'column-width',
        description: '区分流程不同阶段',
        defaultWidth: 30,
        defaultHeight: 400
      }
    ]
  },
  {
    key: 'marker',
    name: '标识类元素',
    icon: 'flag',
    items: [
      {
        type: 'sop-kcp',
        name: 'KCP',
        icon: 'warning',
        description: '关键合规点',
        defaultWidth: 30,
        defaultHeight: 30
      },
      {
        type: 'sop-return-in',
        name: '返入',
        icon: 'arrow-down',
        description: '返回入口标识',
        defaultWidth: 30,
        defaultHeight: 30
      },
      {
        type: 'sop-return-out',
        name: '返出',
        icon: 'arrow-up',
        description: '返回出口标识',
        defaultWidth: 30,
        defaultHeight: 30
      }
    ]
  },
  {
    key: 'auxiliary',
    name: '辅助类元素',
    icon: 'tool',
    items: [
      {
        type: 'sop-document',
        name: '文档',
        icon: 'file-text',
        description: '关联的文档模板',
        defaultWidth: 100,
        defaultHeight: 60
      },
      {
        type: 'sop-text-box',
        name: '文本框',
        icon: 'font-size',
        description: '自由文本框',
        defaultWidth: 120,
        defaultHeight: 40
      },
      {
        type: 'sop-comment',
        name: '注释',
        icon: 'message',
        description: '注释说明',
        defaultWidth: 150,
        defaultHeight: 80
      }
    ]
  }
];

/** 获取所有节点类型 */
export function getAllNodeTypes(): string[] {
  return paletteConfig.flatMap(category => category.items.map(item => item.type));
}

/** 根据类型获取节点配置 */
export function getNodeConfigByType(type: string): PaletteItem | undefined {
  for (const category of paletteConfig) {
    const item = category.items.find(i => i.type === type);
    if (item) return item;
  }
  return undefined;
}
