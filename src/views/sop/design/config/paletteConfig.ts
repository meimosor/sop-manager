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

/** 元素面板配置 - 基础图形 */
export const paletteConfig: PaletteCategory[] = [
  {
    key: 'basic',
    name: '基础图形',
    icon: 'shapes',
    items: [
      // 活动类
      {
        type: 'sop-activity',
        name: '活动',
        icon: 'activity',
        description: '流程的执行活动',
        defaultWidth: 120,
        defaultHeight: 60,
        defaultData: { activityType: 'task' }
      },
      // 角色类
      {
        type: 'sop-customer',
        name: '客户',
        icon: 'customer',
        description: '流程服务的客户',
        defaultWidth: 100,
        defaultHeight: 40,
        defaultData: { roleType: 'customer' }
      },
      {
        type: 'sop-role',
        name: '角色',
        icon: 'role',
        description: '执行活动的流程角色',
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
      // 文档
      {
        type: 'sop-document',
        name: '文档',
        icon: 'document',
        description: '关联的文档模板',
        defaultWidth: 100,
        defaultHeight: 60,
        defaultData: { docType: 'template' }
      },
      // 决策
      {
        type: 'sop-decision',
        name: '决策',
        icon: 'decision',
        description: '决策判断节点',
        defaultWidth: 60,
        defaultHeight: 60,
        defaultData: { activityType: 'decision' }
      },
      // 分割线
      {
        type: 'sop-vline',
        name: '竖分割线',
        icon: 'vline',
        description: '垂直分割线',
        defaultWidth: 4,
        defaultHeight: 200
      },
      {
        type: 'sop-hline',
        name: '横分割线',
        icon: 'hline',
        description: '水平分割线',
        defaultWidth: 200,
        defaultHeight: 4
      },
      // 控制类
      {
        type: 'sop-xor',
        name: 'XOR',
        icon: 'xor',
        description: '多选一控制',
        defaultWidth: 40,
        defaultHeight: 40
      },
      {
        type: 'sop-and',
        name: 'AND',
        icon: 'and',
        description: '并行控制',
        defaultWidth: 40,
        defaultHeight: 40
      },
      {
        type: 'sop-or',
        name: 'OR',
        icon: 'or',
        description: '多选多控制',
        defaultWidth: 40,
        defaultHeight: 40
      },
      // 阶段分隔符
      {
        type: 'sop-phase',
        name: '阶段分隔符',
        icon: 'phase',
        description: '区分流程不同阶段',
        defaultWidth: 30,
        defaultHeight: 30
      },
      // 标识类
      {
        type: 'sop-kcp',
        name: 'KCP',
        icon: 'kcp',
        description: '关键合规点',
        defaultWidth: 30,
        defaultHeight: 30
      },
      {
        type: 'sop-return-in',
        name: '返入',
        icon: 'return-in',
        description: '返回入口标识',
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
      // 文本框
      {
        type: 'sop-text-box',
        name: '自由文本框',
        icon: 'text-box',
        description: '自由文本输入',
        defaultWidth: 120,
        defaultHeight: 40
      },
      // 接口
      {
        type: 'sop-interface',
        name: '接口',
        icon: 'interface',
        description: '系统接口节点',
        defaultWidth: 60,
        defaultHeight: 60
      },
      // 事件
      {
        type: 'sop-event',
        name: '事件',
        icon: 'event',
        description: '触发事件节点',
        defaultWidth: 60,
        defaultHeight: 60
      },
      // 分隔符
      {
        type: 'sop-separator',
        name: '分隔符',
        icon: 'separator',
        description: '流程分隔符',
        defaultWidth: 60,
        defaultHeight: 60
      },
      // 信息系统
      {
        type: 'sop-system',
        name: '信息系统',
        icon: 'system',
        description: '由信息系统实现的活动',
        defaultWidth: 100,
        defaultHeight: 60,
        defaultData: { activityType: 'system' }
      },
      // 横线/竖线
      {
        type: 'sop-line-h',
        name: '横线',
        icon: 'line-h',
        description: '水平连接线',
        defaultWidth: 100,
        defaultHeight: 2
      },
      {
        type: 'sop-line-v',
        name: '竖线',
        icon: 'line-v',
        description: '垂直连接线',
        defaultWidth: 2,
        defaultHeight: 100
      },
      // 协作框
      {
        type: 'sop-collaboration',
        name: '协作框',
        icon: 'collaboration',
        description: '协作区域框',
        defaultWidth: 200,
        defaultHeight: 150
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
