/**
 * 流程设计器主题配置
 * @description 统一的颜色和图标配置
 */

/** 主题色配置 */
export const themeColors = {
  primary: '#1890ff',
  success: '#52c41a',
  warning: '#fa8c16',
  error: '#f5222d',
  purple: '#722ed1',
  cyan: '#13c2c2',
  magenta: '#eb2f96',
  blue: '#2f54eb',
  lime: '#a0d911'
} as const;

/** 章节配置类型 */
export interface SectionConfig {
  key: string;
  title: string;
  icon: string;
  color: string;
  required?: boolean;
  auto?: boolean;
}

/** 流程文件章节配置 */
export const processFileSections: SectionConfig[] = [
  {
    key: 'purpose',
    title: '1. 目的',
    icon: 'material-symbols:flag-outline',
    color: themeColors.primary,
    required: true
  },
  { key: 'scope', title: '2. 适用范围', icon: 'material-symbols:target', color: themeColors.success, required: true },
  {
    key: 'driveRule',
    title: '3. 流程驱动规则',
    icon: 'material-symbols:play-circle-outline',
    color: themeColors.warning
  },
  { key: 'terms', title: '4. 术语', icon: 'material-symbols:book-outline', color: themeColors.purple },
  { key: 'roleResponsibility', title: '5. 角色/职责', icon: 'material-symbols:group-outline', color: themeColors.cyan },
  {
    key: 'activityDesc',
    title: '6. 活动说明',
    icon: 'material-symbols:list-alt-outline',
    color: themeColors.magenta,
    auto: true
  },
  { key: 'relatedPolicies', title: '7. 相关制度', icon: 'material-symbols:policy-outline', color: themeColors.blue },
  {
    key: 'relatedFiles',
    title: '8. 流程相关文件',
    icon: 'material-symbols:folder-open-outline',
    color: themeColors.lime
  },
  { key: 'kpi', title: '9. 流程关键测评指标板', icon: 'material-symbols:analytics-outline', color: themeColors.error }
];

/** 流程属性章节配置 */
export const processPropertySections: SectionConfig[] = [
  { key: 'basic', title: '基本信息', icon: 'material-symbols:info-outline', color: themeColors.primary },
  { key: 'responsibility', title: '责任信息', icon: 'material-symbols:person-outline', color: themeColors.success },
  { key: 'permission', title: '权限信息', icon: 'material-symbols:lock-outline', color: themeColors.warning }
];

/** 活动明细章节配置 */
export const activityDetailSections: Record<string, { icon: string; color: string }> = {
  input: { icon: 'material-symbols:input', color: themeColors.primary },
  output: { icon: 'material-symbols:output', color: themeColors.success },
  specification: { icon: 'material-symbols:checklist', color: themeColors.warning },
  indicator: { icon: 'material-symbols:analytics-outline', color: themeColors.purple },
  system: { icon: 'material-symbols:computer-outline', color: themeColors.cyan },
  timeLimit: { icon: 'material-symbols:schedule', color: themeColors.magenta },
  inputDesc: { icon: 'material-symbols:description-outline', color: themeColors.blue },
  outputDesc: { icon: 'material-symbols:article-outline', color: themeColors.lime },
  activityDesc: { icon: 'material-symbols:notes', color: themeColors.error }
};

/** 权限类型配置 */
export const permissionTypeConfig: Record<string, { color: string; icon: string }> = {
  role: { color: themeColors.primary, icon: 'material-symbols:badge-outline' },
  post: { color: themeColors.success, icon: 'material-symbols:work-outline' },
  dept: { color: themeColors.warning, icon: 'material-symbols:apartment' }
};

/** 文件类型配置 */
export const fileTypeConfig: Record<string, { color: string; icon: string }> = {
  template: { color: themeColors.primary, icon: 'material-symbols:draft-outline' },
  guide: { color: themeColors.success, icon: 'material-symbols:menu-book-outline' },
  record: { color: themeColors.warning, icon: 'material-symbols:history-edu' },
  spec: { color: themeColors.purple, icon: 'material-symbols:rule' }
};

/**
 * 生成带透明度的颜色
 * @param color 基础颜色
 * @param opacity 透明度 (0-100)
 */
export const withOpacity = (color: string, opacity: number = 15): string => {
  return `${color}${opacity.toString(16).padStart(2, '0')}`;
};

/**
 * 获取章节样式
 * @param color 主题色
 */
export const getSectionStyle = (color: string) => ({
  backgroundColor: withOpacity(color),
  color
});
