/**
 * 元素面板配置
 * @description 定义可拖拽到画布的元素分类和配置
 * @version 2.0.0 - 按业务类型分为 6 大类
 */

/** 元素项配置 */
export interface PaletteItem {
  /** 元素类型（对应节点 shape） */
  type: string;
  /** 元素名称 */
  name: string;
  /** 元素图标 */
  icon: string;
  /** 元素描述 */
  description: string;
  /** 默认宽度 */
  defaultWidth: number;
  /** 默认高度 */
  defaultHeight: number;
  /** 默认数据 */
  defaultData?: Record<string, any>;
}

/** 元素分类配置 */
export interface PaletteCategory {
  /** 分类唯一标识 */
  key: string;
  /** 分类名称 */
  name: string;
  /** 分类图标 */
  icon: string;
  /** 是否默认折叠 */
  collapsed: boolean;
  /** 分类下的元素列表 */
  items: PaletteItem[];
}

/**
 * 元素面板配置 - 按业务类型分为 6 大类
 * 1. 角色类（Role）- 流程参与者
 * 2. 活动类（Activity）- 流程执行节点
 * 3. 控制类（Control）- 流程控制逻辑
 * 4. 结构类（Structure）- 流程结构元素
 * 5. 标识类（Marker）- 流程标识符号
 * 6. 辅助类（Auxiliary）- 辅助说明元素
 */
export const paletteConfig: PaletteCategory[] = [
  // ==================== 角色类 ====================
  {
    key: 'role',
    name: '角色类',
    icon: 'role-group',
    collapsed: false,
    items: [
      {
        type: 'sop-role',
        name: '角色',
        icon: 'role',
        description: '执行活动的流程角色，需定义到岗位',
        defaultWidth: 100,
        defaultHeight: 40,
        defaultData: { roleType: 'normal' }
      },
      {
        type: 'sop-virtual-role',
        name: '虚拟角色',
        icon: 'virtual-role',
        description: '不需要映射到岗位的角色',
        defaultWidth: 100,
        defaultHeight: 40,
        defaultData: { roleType: 'virtual' }
      },
      {
        type: 'sop-public-role',
        name: '公共角色',
        icon: 'public-role',
        description: '跨流程共享的角色',
        defaultWidth: 100,
        defaultHeight: 40,
        defaultData: { roleType: 'public' }
      },
      {
        type: 'sop-customer',
        name: '客户',
        icon: 'customer',
        description: '流程服务的客户对象',
        defaultWidth: 100,
        defaultHeight: 40,
        defaultData: { roleType: 'customer' }
      }
    ]
  },

  // ==================== 活动类 ====================
  {
    key: 'activity',
    name: '活动类',
    icon: 'activity-group',
    collapsed: false,
    items: [
      {
        type: 'sop-activity',
        name: '活动',
        icon: 'activity',
        description: '流程的执行活动',
        defaultWidth: 120,
        defaultHeight: 60,
        defaultData: { activityType: 'task' }
      },
      {
        type: 'sop-decision',
        name: '决策',
        icon: 'decision',
        description: '审批或审核活动（红色菱形）',
        defaultWidth: 60,
        defaultHeight: 60,
        defaultData: { activityType: 'decision' }
      },
      {
        type: 'sop-review',
        name: '评审',
        icon: 'review',
        description: '评审节点（绿色菱形）',
        defaultWidth: 60,
        defaultHeight: 60,
        defaultData: { activityType: 'review' }
      },
      {
        type: 'sop-system',
        name: '信息系统',
        icon: 'system',
        description: '由信息系统实现的活动',
        defaultWidth: 100,
        defaultHeight: 60,
        defaultData: { activityType: 'system' }
      },
      {
        type: 'sop-collaboration',
        name: '协作框',
        icon: 'collaboration',
        description: '多个活动共同完成的协作区域',
        defaultWidth: 200,
        defaultHeight: 150
      }
    ]
  },

  // ==================== 控制类 ====================
  {
    key: 'control',
    name: '控制类',
    icon: 'control-group',
    collapsed: true,
    items: [
      {
        type: 'sop-xor',
        name: 'XOR',
        icon: 'xor',
        description: '多选一，N条分支只能选其一',
        defaultWidth: 40,
        defaultHeight: 40
      },
      {
        type: 'sop-and',
        name: 'AND',
        icon: 'and',
        description: '并行，N条分支必须同时发生',
        defaultWidth: 40,
        defaultHeight: 40
      },
      {
        type: 'sop-or',
        name: 'OR',
        icon: 'or',
        description: '多选多，N条分支可选M个',
        defaultWidth: 40,
        defaultHeight: 40
      }
    ]
  },

  // ==================== 结构类 ====================
  {
    key: 'structure',
    name: '结构类',
    icon: 'structure-group',
    collapsed: true,
    items: [
      {
        type: 'sop-vline',
        name: '竖分割线',
        icon: 'vline',
        description: '垂直分割线，区分角色和活动',
        defaultWidth: 4,
        defaultHeight: 200
      },
      {
        type: 'sop-hline',
        name: '横分割线',
        icon: 'hline',
        description: '水平分割线，区分角色和活动',
        defaultWidth: 200,
        defaultHeight: 4
      },
      {
        type: 'sop-phase',
        name: '阶段分隔符',
        icon: 'phase',
        description: '区分流程的不同阶段',
        defaultWidth: 30,
        defaultHeight: 30
      },
      {
        type: 'sop-line-h',
        name: '横线',
        icon: 'line-h',
        description: '水平实线',
        defaultWidth: 100,
        defaultHeight: 2
      },
      {
        type: 'sop-line-v',
        name: '竖线',
        icon: 'line-v',
        description: '垂直实线',
        defaultWidth: 2,
        defaultHeight: 100
      },
      {
        type: 'sop-dashed-h',
        name: '横虚线',
        icon: 'dashed-h',
        description: '水平虚线',
        defaultWidth: 100,
        defaultHeight: 2
      },
      {
        type: 'sop-dashed-v',
        name: '竖虚线',
        icon: 'dashed-v',
        description: '垂直虚线',
        defaultWidth: 2,
        defaultHeight: 100
      },
      {
        type: 'sop-end',
        name: '流程结束',
        icon: 'end',
        description: '流程的结束符',
        defaultWidth: 80,
        defaultHeight: 40
      }
    ]
  },

  // ==================== 标识类 ====================
  {
    key: 'marker',
    name: '标识类',
    icon: 'marker-group',
    collapsed: true,
    items: [
      {
        type: 'sop-kcp',
        name: 'KCP',
        icon: 'kcp',
        description: '关键合规点（Key Control Point）',
        defaultWidth: 30,
        defaultHeight: 30
      },
      {
        type: 'sop-return-in',
        name: '返入',
        icon: 'return-in',
        description: '审核不通过时的返回入口',
        defaultWidth: 30,
        defaultHeight: 30
      },
      {
        type: 'sop-return-out',
        name: '返出',
        icon: 'return-out',
        description: '返回出口标识',
        defaultWidth: 30,
        defaultHeight: 30
      },
      {
        type: 'sop-interface',
        name: '接口',
        icon: 'interface',
        description: '系统接口标识',
        defaultWidth: 60,
        defaultHeight: 60
      },
      {
        type: 'sop-event',
        name: '事件',
        icon: 'event',
        description: '信息对象状态，控制业务路径',
        defaultWidth: 60,
        defaultHeight: 60
      }
    ]
  },

  // ==================== 辅助类 ====================
  {
    key: 'auxiliary',
    name: '辅助类',
    icon: 'auxiliary-group',
    collapsed: true,
    items: [
      {
        type: 'sop-document',
        name: '文档',
        icon: 'document',
        description: '活动涉及的模板、规范、记录',
        defaultWidth: 100,
        defaultHeight: 60,
        defaultData: { docType: 'template' }
      },
      {
        type: 'sop-text-box',
        name: '自由文本框',
        icon: 'text-box',
        description: '自定义文本输入框',
        defaultWidth: 120,
        defaultHeight: 40
      },
      {
        type: 'sop-comment',
        name: '注释框',
        icon: 'comment',
        description: '解释说明的文本框（虚线边）',
        defaultWidth: 120,
        defaultHeight: 60
      },
      {
        type: 'sop-separator',
        name: '分隔符',
        icon: 'separator',
        description: '流程分隔符',
        defaultWidth: 60,
        defaultHeight: 60
      },
      {
        type: 'sop-term',
        name: '术语',
        icon: 'term',
        description: '专业术语定义和规范',
        defaultWidth: 100,
        defaultHeight: 40
      }
    ]
  }
];

// ==================== 工具函数 ====================

/**
 * 获取所有节点类型
 * @returns 所有节点类型数组
 */
export function getAllNodeTypes(): string[] {
  return paletteConfig.flatMap(category => category.items.map(item => item.type));
}

/**
 * 根据类型获取节点配置
 * @param type 节点类型
 * @returns 节点配置或 undefined
 */
export function getNodeConfigByType(type: string): PaletteItem | undefined {
  for (const category of paletteConfig) {
    const item = category.items.find(i => i.type === type);
    if (item) return item;
  }
  return undefined;
}

/**
 * 根据分类获取元素列表
 * @param categoryKey 分类标识
 * @returns 元素列表
 */
export function getItemsByCategory(categoryKey: string): PaletteItem[] {
  const category = paletteConfig.find(c => c.key === categoryKey);
  return category?.items ?? [];
}

/**
 * 获取元素所属分类
 * @param type 元素类型
 * @returns 分类标识或 undefined
 */
export function getCategoryByType(type: string): string | undefined {
  for (const category of paletteConfig) {
    if (category.items.some(item => item.type === type)) {
      return category.key;
    }
  }
  return undefined;
}
