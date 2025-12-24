/**
 * 流程属性模块类型定义
 * @description 定义流程属性各分组的数据结构
 * @version 1.0.0
 */

/** 查阅权限项 */
export interface ViewPermission {
  id?: string;
  /** 权限类型：role-角色 / post-岗位 / dept-部门 */
  type: 'role' | 'post' | 'dept';
  /** 目标ID */
  targetId: string;
  /** 目标名称（用于显示） */
  targetName: string;
}

/** 流程属性完整数据 */
export interface ProcessPropertyData {
  /** 流程ID */
  processId?: string;
  // ===== 基本信息 =====
  /** 流程编号（系统自动生成） */
  processCode: string;
  /** 流程名称 */
  processName: string;
  /** 适用范围 */
  scope: string;
  /** 发布时间 */
  publishTime?: string;
  /** 版本号 */
  version: number;
  /** 有效期（月） */
  validPeriod: number;
  /** 流程状态 */
  status: ProcessStatus;
  // ===== 责任信息 =====
  /** 流程责任人ID */
  ownerId?: string;
  /** 流程责任人名称 */
  ownerName?: string;
  /** 责任部门ID */
  ownerDeptId?: string;
  /** 责任部门名称 */
  ownerDeptName?: string;
  // ===== 权限信息 =====
  /** 查阅权限列表 */
  viewPermissions: ViewPermission[];
}

/** 流程状态类型 */
export type ProcessStatus = 'draft' | 'pending' | 'published' | 'archived';

/** 流程状态选项 */
export const processStatusOptions = [
  { label: '草稿', value: 'draft', type: 'default' },
  { label: '待审批', value: 'pending', type: 'warning' },
  { label: '已发布', value: 'published', type: 'success' },
  { label: '已归档', value: 'archived', type: 'info' }
] as const;

/** 有效期选项（月） */
export const validPeriodOptions = [
  { label: '6个月', value: 6 },
  { label: '12个月', value: 12 },
  { label: '18个月', value: 18 },
  { label: '24个月', value: 24 },
  { label: '36个月', value: 36 }
];

/** 权限类型选项 */
export const permissionTypeOptions = [
  { label: '角色', value: 'role' },
  { label: '岗位', value: 'post' },
  { label: '部门', value: 'dept' }
];

/** 创建空的流程属性数据 */
export function createEmptyPropertyData(): ProcessPropertyData {
  return {
    processCode: '',
    processName: '',
    scope: '',
    version: 1,
    validPeriod: 12,
    status: 'draft',
    viewPermissions: []
  };
}

/** 获取状态标签类型 */
export function getStatusType(status: ProcessStatus): 'primary' | 'info' | 'success' | 'warning' | 'error' | 'default' {
  const opt = processStatusOptions.find(o => o.value === status);
  return (opt?.type || 'default') as 'primary' | 'info' | 'success' | 'warning' | 'error' | 'default';
}

/** 获取状态标签文本 */
export function getStatusLabel(status: ProcessStatus): string {
  const opt = processStatusOptions.find(o => o.value === status);
  return opt?.label || '未知';
}
