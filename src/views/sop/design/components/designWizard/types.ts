/**
 * 设计向导类型定义
 * @description 定义向导步骤、验证规则、状态管理相关类型
 * @version 1.0.0
 */

/** 步骤状态 */
export type StepStatus = 'pending' | 'active' | 'completed' | 'error';

/** 验证级别 */
export type ValidationLevel = 'error' | 'warning' | 'info';

/** 向导步骤定义 */
export interface WizardStep {
  /** 步骤键名 */
  key: string;
  /** 步骤标题 */
  title: string;
  /** 步骤图标 */
  icon: string;
  /** 步骤描述 */
  description?: string;
  /** 是否必须完成 */
  required: boolean;
  /** 当前状态 */
  status: StepStatus;
}

/** 验证项 */
export interface ValidationItem {
  /** 验证项ID */
  id: string;
  /** 验证级别 */
  level: ValidationLevel;
  /** 验证消息 */
  message: string;
  /** 关联步骤 */
  stepKey: string;
  /** 关联字段 */
  field?: string;
  /** 是否已修复 */
  fixed?: boolean;
}

/** 验证结果 */
export interface ValidationResult {
  /** 是否通过 */
  passed: boolean;
  /** 错误数量 */
  errorCount: number;
  /** 警告数量 */
  warningCount: number;
  /** 验证项列表 */
  items: ValidationItem[];
}

/** 步骤验证规则 */
export interface StepValidationRule {
  /** 步骤键名 */
  stepKey: string;
  /** 验证函数 */
  validate: () => ValidationItem[];
}

/** 向导数据 */
export interface WizardData {
  /** 流程ID */
  processId?: string;
  /** 流程图数据 */
  graphData?: any;
  /** 流程文件数据 */
  fileData?: any;
  /** 流程属性数据 */
  propertyData?: any;
}

/** 默认步骤配置 */
export const defaultSteps: WizardStep[] = [
  {
    key: 'graph',
    title: '流程图',
    icon: 'material-symbols:account-tree-outline',
    description: '绘制可视化流程图',
    required: true,
    status: 'active'
  },
  {
    key: 'file',
    title: '流程文件',
    icon: 'material-symbols:description-outline',
    description: '编辑流程文件内容',
    required: true,
    status: 'pending'
  },
  {
    key: 'property',
    title: '流程属性',
    icon: 'material-symbols:settings-outline',
    description: '配置流程基本属性',
    required: true,
    status: 'pending'
  },
  {
    key: 'validation',
    title: '规范检查',
    icon: 'material-symbols:checklist',
    description: '系统自动检查规范性',
    required: true,
    status: 'pending'
  },
  {
    key: 'submit',
    title: '提交审批',
    icon: 'material-symbols:send-outline',
    description: '提交至审批流程',
    required: true,
    status: 'pending'
  }
];

/** 创建空的验证结果 */
export function createEmptyValidationResult(): ValidationResult {
  return {
    passed: true,
    errorCount: 0,
    warningCount: 0,
    items: []
  };
}

/** 获取步骤状态样式类型 */
export function getStepStatusType(status: StepStatus): string {
  switch (status) {
    case 'completed':
      return 'success';
    case 'error':
      return 'error';
    case 'active':
      return 'primary';
    default:
      return 'default';
  }
}

/** 获取验证级别图标 */
export function getValidationIcon(level: ValidationLevel): string {
  switch (level) {
    case 'error':
      return 'material-symbols:error-outline';
    case 'warning':
      return 'material-symbols:warning-outline';
    case 'info':
      return 'material-symbols:info-outline';
    default:
      return 'material-symbols:info-outline';
  }
}

/** 获取验证级别颜色 */
export function getValidationColor(level: ValidationLevel): string {
  switch (level) {
    case 'error':
      return '#f5222d';
    case 'warning':
      return '#faad14';
    case 'info':
      return '#1890ff';
    default:
      return '#1890ff';
  }
}
