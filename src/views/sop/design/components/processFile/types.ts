/**
 * 流程文件模块类型定义
 * @description 定义流程文件各章节的数据结构
 * @version 1.0.0
 */

/** 流程驱动规则 */
export interface DriveRule {
  /** 驱动类型：event-事件驱动 / time-时间驱动 / both-混合驱动 */
  type: 'event' | 'time' | 'both';
  /** 事件描述（事件驱动时填写） */
  eventDesc?: string;
  /** 时间单位 */
  timeUnit?: 'day' | 'week' | 'month' | 'quarter' | 'year';
  /** 频率 */
  frequency?: number;
  /** 提醒人ID列表 */
  reminderIds?: string[];
}

/** 术语定义 */
export interface TermItem {
  id?: string;
  /** 术语名称 */
  name: string;
  /** 术语定义 */
  definition: string;
}

/** 角色职责 */
export interface RoleResponsibility {
  id?: string;
  /** 角色ID */
  roleId?: string;
  /** 角色名称 */
  roleName: string;
  /** 岗位名称 */
  positionName: string;
  /** 角色职责 */
  responsibility: string;
}

/** 活动说明（自动生成） */
export interface ActivityDescription {
  id?: string;
  /** 活动编号（如 01、02、03） */
  activityCode: string;
  /** 执行角色 */
  executorRole: string;
  /** 活动名称 */
  activityName: string;
  /** 活动说明 */
  activityDesc: string;
}

/** 相关制度 */
export interface RelatedPolicy {
  id?: string;
  /** 制度编号 */
  policyCode: string;
  /** 制度名称 */
  policyName: string;
  /** 文件地址 */
  fileUrl?: string;
}

/** 流程相关文件 */
export interface RelatedFile {
  id?: string;
  /** 文件编号 */
  fileCode: string;
  /** 文件名称 */
  fileName: string;
  /** 文件类型：template-模板表单 / guide-操作指导 / record-记录表单 / spec-操作规范 */
  fileType: 'template' | 'guide' | 'record' | 'spec';
  /** 文件地址 */
  fileUrl?: string;
  /** OSS文件ID */
  ossId?: string;
}

/** KPI指标 */
export interface KpiIndicator {
  id?: string;
  /** 指标名称 */
  name: string;
  /** 设置目的 */
  purpose: string;
  /** 定义 */
  definition: string;
  /** 计算公式 */
  formula: string;
  /** 单位名称 */
  unit: string;
  /** 目标值 */
  targetValue?: string;
}

/** 流程文件完整数据 */
export interface ProcessFileData {
  /** 流程ID */
  processId?: string;
  /** 目的 */
  purpose: string;
  /** 适用范围 */
  scope: string;
  /** 驱动规则 */
  driveRule: DriveRule;
  /** 术语列表 */
  terms: TermItem[];
  /** 角色职责列表 */
  roleResponsibilities: RoleResponsibility[];
  /** 活动说明列表（自动生成） */
  activityDescriptions: ActivityDescription[];
  /** 相关制度列表 */
  relatedPolicies: RelatedPolicy[];
  /** 相关文件列表 */
  relatedFiles: RelatedFile[];
  /** KPI指标列表 */
  kpiIndicators: KpiIndicator[];
}

/** 创建空的流程文件数据 */
export function createEmptyProcessFileData(): ProcessFileData {
  return {
    purpose: '',
    scope: '',
    driveRule: { type: 'event' },
    terms: [],
    roleResponsibilities: [],
    activityDescriptions: [],
    relatedPolicies: [],
    relatedFiles: [],
    kpiIndicators: []
  };
}

/** 文件类型选项 */
export const fileTypeOptions = [
  { label: '模板表单', value: 'template' },
  { label: '操作指导', value: 'guide' },
  { label: '记录表单', value: 'record' },
  { label: '操作规范', value: 'spec' }
];

/** 驱动类型选项 */
export const driveTypeOptions = [
  { label: '事件驱动', value: 'event' },
  { label: '时间驱动', value: 'time' },
  { label: '事件+时间', value: 'both' }
];

/** 时间单位选项 */
export const timeUnitOptions = [
  { label: '天', value: 'day' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
  { label: '季度', value: 'quarter' },
  { label: '年', value: 'year' }
];
