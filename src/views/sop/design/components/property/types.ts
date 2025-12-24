/**
 * 属性面板类型定义
 * @description 定义元素明细配置的数据结构
 * @version 1.0.0
 */

/** 输入项 */
export interface InputItem {
  id?: string;
  code: string; // 编号
  name: string; // 名称
  source: string; // 来源
}

/** 输出项 */
export interface OutputItem {
  id?: string;
  code: string; // 编号
  name: string; // 名称
  target: string; // 去向
}

/** 操作规范 */
export interface Specification {
  id?: string;
  code: string; // 编号
  name: string; // 名称
  source: string; // 来源
  fileUrl?: string; // 文件地址
}

/** 指标项 */
export interface Indicator {
  id?: string;
  name: string; // 活动KPI
  targetValue: string; // 目标值
}

/** 风险控制点 */
export interface RiskPoint {
  id?: string;
  name: string; // 风险点名称
  description?: string; // 描述
}

/** 关联系统 */
export interface RelatedSystem {
  id?: string;
  code: string; // 系统编码（QMS/ERP/MES等）
  name: string; // 系统名称
}

/** 关联标准 */
export interface RelatedStandard {
  id?: string;
  code: string; // 标准编号
  name: string; // 标准名称
  fileUrl?: string; // 文件地址
}

/** 活动明细数据 */
export interface ActivityDetail {
  /** 输入列表 */
  inputs: InputItem[];
  /** 输出列表 */
  outputs: OutputItem[];
  /** 操作规范列表 */
  specifications: Specification[];
  /** 指标列表 */
  indicators: Indicator[];
  /** 风险控制点列表 */
  riskPoints: RiskPoint[];
  /** 关联信息系统 */
  systems: RelatedSystem[];
  /** 关联标准 */
  standards: RelatedStandard[];
  /** 办理时限 */
  timeLimit: string;
  /** 输入说明 */
  inputDesc: string;
  /** 输出说明 */
  outputDesc: string;
  /** 活动说明 */
  activityDesc: string;
}

/** 节点基本属性 */
export interface NodeBasicProps {
  /** 节点ID */
  id: string;
  /** 节点类型 */
  shape: string;
  /** 节点标签 */
  label: string;
  /** 宽度 */
  width: number;
  /** 高度 */
  height: number;
  /** X坐标 */
  x: number;
  /** Y坐标 */
  y: number;
}

/** 节点样式属性 */
export interface NodeStyleProps {
  /** 填充颜色 */
  fillColor: string;
  /** 填充透明度 */
  fillOpacity: number;
  /** 边框颜色 */
  strokeColor: string;
  /** 边框宽度 */
  strokeWidth: number;
  /** 边框样式 */
  strokeStyle: 'solid' | 'dashed' | 'dotted';
  /** 字体大小 */
  fontSize: number;
  /** 字体颜色 */
  fontColor: string;
  /** 字体加粗 */
  fontBold: boolean;
}

/** 元素分类 */
export type ElementCategory = 'role' | 'activity' | 'control' | 'structure' | 'marker' | 'auxiliary';

/** 根据节点类型获取分类 */
export function getElementCategory(shape: string): ElementCategory {
  const categoryMap: Record<string, ElementCategory> = {
    // 角色类
    'sop-role': 'role',
    'sop-virtual-role': 'role',
    'sop-public-role': 'role',
    'sop-customer': 'role',
    // 活动类
    'sop-activity': 'activity',
    'sop-decision': 'activity',
    'sop-review': 'activity',
    'sop-system': 'activity',
    'sop-collaboration': 'activity',
    // 控制类
    'sop-xor': 'control',
    'sop-and': 'control',
    'sop-or': 'control',
    // 结构类
    'sop-vline': 'structure',
    'sop-hline': 'structure',
    'sop-phase': 'structure',
    'sop-line-h': 'structure',
    'sop-line-v': 'structure',
    'sop-dashed-h': 'structure',
    'sop-dashed-v': 'structure',
    'sop-end': 'structure',
    // 标识类
    'sop-kcp': 'marker',
    'sop-return-in': 'marker',
    'sop-return-out': 'marker',
    'sop-interface': 'marker',
    'sop-event': 'marker',
    // 辅助类
    'sop-document': 'auxiliary',
    'sop-text-box': 'auxiliary',
    'sop-comment': 'auxiliary',
    'sop-separator': 'auxiliary',
    'sop-term': 'auxiliary'
  };
  return categoryMap[shape] || 'auxiliary';
}

/** 判断是否为活动类元素 */
export function isActivityElement(shape: string): boolean {
  return getElementCategory(shape) === 'activity';
}

/** 判断是否为角色类元素 */
export function isRoleElement(shape: string): boolean {
  return getElementCategory(shape) === 'role';
}

/** 创建空的活动明细数据 */
export function createEmptyActivityDetail(): ActivityDetail {
  return {
    inputs: [],
    outputs: [],
    specifications: [],
    indicators: [],
    riskPoints: [],
    systems: [],
    standards: [],
    timeLimit: '',
    inputDesc: '',
    outputDesc: '',
    activityDesc: ''
  };
}
