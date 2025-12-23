/**
 * SOP模块API类型定义
 */
declare namespace Api {
  /**
   * namespace Sop
   *
   * SOP流程管理模块
   */
  namespace Sop {
    // ==================== 流程架构 ====================

    /** 流程架构 */
    type Architecture = Common.CommonRecord<{
      /** 架构ID */
      architectureId: CommonType.IdType;
      /** 父架构ID */
      parentId: CommonType.IdType;
      /** 父架构名称 */
      parentName: string;
      /** 祖级列表 */
      ancestors: string;
      /** 架构名称 */
      architectureName: string;
      /** 架构编码 */
      architectureCode: string;
      /** 架构类型 */
      architectureType: string;
      /** 图标 */
      icon: string;
      /** 图标颜色 */
      iconColor: string;
      /** 显示顺序 */
      orderNum: number;
      /** 负责人ID */
      leader: CommonType.IdType;
      /** 负责人名称 */
      leaderName: string;
      /** 状态 */
      status: Common.EnableStatus;
      /** 备注 */
      remark: string;
      /** 子架构 */
      children: Architecture[];
    }>;

    /** 架构搜索参数 */
    type ArchitectureSearchParams = CommonType.RecordNullable<Pick<Architecture, 'architectureName' | 'status'>>;

    /** 架构操作参数 */
    type ArchitectureOperateParams = CommonType.RecordNullable<
      Pick<
        Architecture,
        | 'architectureId'
        | 'parentId'
        | 'architectureName'
        | 'architectureCode'
        | 'architectureType'
        | 'icon'
        | 'iconColor'
        | 'orderNum'
        | 'leader'
        | 'status'
        | 'remark'
      >
    >;

    /** 架构流程混合树节点 */
    type ArchitectureProcessTreeNode = {
      /** 节点ID（架构为正数，流程为负数） */
      id: number;
      /** 父节点ID */
      parentId: number;
      /** 节点名称（兼容 TreeBuildUtils 生成的 label 字段） */
      name?: string;
      /** 节点名称（TreeBuildUtils 生成） */
      label?: string;
      /** 节点编码 */
      code: string;
      /** 节点类型：architecture-架构，process-流程 */
      nodeType: 'architecture' | 'process';
      /** 架构类型（仅架构节点） */
      architectureType?: string;
      /** 图标 */
      icon?: string;
      /** 图标颜色 */
      iconColor?: string;
      /** 状态 */
      status?: string;
      /** 流程状态（仅流程节点） */
      processStatus?: string;
      /** 版本号（仅流程节点） */
      version?: number;
      /** 原始ID（真实的架构ID或流程ID） */
      originalId: number;
      /** 排序权重 */
      weight?: number;
      /** 子节点 */
      children?: ArchitectureProcessTreeNode[];
    };

    // ==================== 流程定义 ====================

    /** 流程状态 */
    type ProcessStatus = 'draft' | 'pending' | 'published' | 'archived';

    /** 驱动类型 */
    type DriveType = 'event' | 'time' | 'both';

    /** 流程定义 */
    type Process = Common.CommonRecord<{
      /** 流程ID */
      processId: CommonType.IdType;
      /** 所属架构ID */
      architectureId: CommonType.IdType;
      /** 所属架构名称 */
      architectureName: string;
      /** 流程编号 */
      processCode: string;
      /** 流程名称 */
      processName: string;
      /** 流程目的 */
      processPurpose: string;
      /** 适用范围 */
      processScope: string;
      /** 流程状态 */
      processStatus: ProcessStatus;
      /** 版本号 */
      version: number;
      /** 责任人ID */
      ownerId: CommonType.IdType;
      /** 责任人名称 */
      ownerName: string;
      /** 责任部门ID */
      ownerDeptId: CommonType.IdType;
      /** 责任部门名称 */
      ownerDeptName: string;
      /** 驱动类型 */
      driveType: DriveType;
      /** 驱动事件 */
      driveEvent: string;
      /** 时间单位 */
      driveTimeUnit: string;
      /** 频率 */
      driveFrequency: number;
      /** 提醒人ID */
      driveReminderId: CommonType.IdType;
      /** 提醒人名称 */
      driveReminderName: string;
      /** 生效日期 */
      effectiveDate: string;
      /** 失效日期 */
      expiryDate: string;
      /** 流程图数据 */
      graphData: string;
      /** 备注 */
      remark: string;
    }>;

    /** 流程搜索参数 */
    type ProcessSearchParams = CommonType.RecordNullable<
      Pick<Process, 'architectureId' | 'processName' | 'processCode' | 'processStatus' | 'ownerId'> &
        Api.Common.CommonSearchParams
    >;

    /** 流程操作参数 */
    type ProcessOperateParams = CommonType.RecordNullable<
      Pick<
        Process,
        | 'processId'
        | 'architectureId'
        | 'processCode'
        | 'processName'
        | 'processPurpose'
        | 'processScope'
        | 'ownerId'
        | 'ownerDeptId'
        | 'driveType'
        | 'driveEvent'
        | 'driveTimeUnit'
        | 'driveFrequency'
        | 'driveReminderId'
        | 'effectiveDate'
        | 'expiryDate'
        | 'graphData'
        | 'remark'
      >
    >;

    /** 流程列表 */
    type ProcessList = Common.PaginatingQueryRecord<Process>;

    /** 流程完整信息 */
    type ProcessFullInfo = Process & {
      roles: ProcessRole[];
      activities: ProcessActivity[];
      files: ProcessFile[];
      kpis: ProcessKpi[];
    };

    // ==================== 流程角色 ====================

    /** 角色类型 */
    type RoleType = 'normal' | 'virtual' | 'public' | 'customer';

    /** 流程角色 */
    type ProcessRole = Common.CommonRecord<{
      /** 角色ID */
      roleId: CommonType.IdType;
      /** 所属流程ID */
      processId: CommonType.IdType;
      /** 角色名称 */
      roleName: string;
      /** 角色类型 */
      roleType: RoleType;
      /** 角色类型名称 */
      roleTypeName: string;
      /** 角色编码 */
      roleCode: string;
      /** 关联岗位ID */
      postIds: string;
      /** 关联岗位名称 */
      postNames: string;
      /** 职责描述 */
      responsibility: string;
      /** 显示顺序 */
      orderNum: number;
      /** 泳道颜色 */
      swimlaneColor: string;
      /** 泳道高度 */
      swimlaneHeight: number;
    }>;

    /** 角色操作参数 */
    type ProcessRoleOperateParams = CommonType.RecordNullable<
      Pick<
        ProcessRole,
        | 'roleId'
        | 'processId'
        | 'roleName'
        | 'roleType'
        | 'roleCode'
        | 'postIds'
        | 'responsibility'
        | 'orderNum'
        | 'swimlaneColor'
        | 'swimlaneHeight'
      >
    >;

    // ==================== 流程活动 ====================

    /** 活动类型 */
    type ActivityType = 'task' | 'decision' | 'review' | 'system';

    /** 流程活动 */
    type ProcessActivity = Common.CommonRecord<{
      /** 活动ID */
      activityId: CommonType.IdType;
      /** 所属流程ID */
      processId: CommonType.IdType;
      /** 活动编号 */
      activityCode: string;
      /** 活动名称 */
      activityName: string;
      /** 活动类型 */
      activityType: ActivityType;
      /** 活动类型名称 */
      activityTypeName: string;
      /** 执行角色ID */
      roleId: CommonType.IdType;
      /** 执行角色名称 */
      roleName: string;
      /** 活动说明 */
      description: string;
      /** 输入说明 */
      inputDesc: string;
      /** 输出说明 */
      outputDesc: string;
      /** 办理时限 */
      timeLimit: string;
      /** 是否KCP */
      isKcp: string;
      /** KCP说明 */
      kcpDesc: string;
      /** 关联信息系统 */
      infoSystem: string;
      /** 流程图节点ID */
      nodeId: string;
      /** X坐标 */
      positionX: number;
      /** Y坐标 */
      positionY: number;
      /** 显示顺序 */
      orderNum: number;
      /** 输入列表 */
      inputs: ActivityIo[];
      /** 输出列表 */
      outputs: ActivityIo[];
    }>;

    /** 活动操作参数 */
    type ProcessActivityOperateParams = CommonType.RecordNullable<
      Pick<
        ProcessActivity,
        | 'activityId'
        | 'processId'
        | 'activityCode'
        | 'activityName'
        | 'activityType'
        | 'roleId'
        | 'description'
        | 'inputDesc'
        | 'outputDesc'
        | 'timeLimit'
        | 'isKcp'
        | 'kcpDesc'
        | 'infoSystem'
        | 'nodeId'
        | 'positionX'
        | 'positionY'
        | 'orderNum'
      >
    >;

    // ==================== 活动输入输出 ====================

    /** IO类型 */
    type IoType = 'input' | 'output';

    /** 活动输入输出 */
    type ActivityIo = Common.CommonRecord<{
      /** IO ID */
      ioId: CommonType.IdType;
      /** 所属活动ID */
      activityId: CommonType.IdType;
      /** IO类型 */
      ioType: IoType;
      /** IO编号 */
      ioCode: string;
      /** IO名称 */
      ioName: string;
      /** 来源/去向 */
      ioSource: string;
      /** 关联文件ID */
      fileId: CommonType.IdType;
      /** 关联文件名称 */
      fileName: string;
      /** 显示顺序 */
      orderNum: number;
    }>;

    /** IO操作参数 */
    type ActivityIoOperateParams = CommonType.RecordNullable<
      Pick<ActivityIo, 'ioId' | 'activityId' | 'ioType' | 'ioCode' | 'ioName' | 'ioSource' | 'fileId' | 'orderNum'>
    >;

    // ==================== 流程文件 ====================

    /** 文件类型 */
    type FileType = 'template' | 'guide' | 'record' | 'spec';

    /** 流程文件 */
    type ProcessFile = Common.CommonRecord<{
      /** 文件ID */
      fileId: CommonType.IdType;
      /** 所属流程ID */
      processId: CommonType.IdType;
      /** 关联活动ID */
      activityId: CommonType.IdType;
      /** 关联活动名称 */
      activityName: string;
      /** 文件编号 */
      fileCode: string;
      /** 文件名称 */
      fileName: string;
      /** 文件类型 */
      fileType: FileType;
      /** 文件类型名称 */
      fileTypeName: string;
      /** OSS文件ID */
      ossId: CommonType.IdType;
      /** 文件URL */
      fileUrl: string;
      /** 文件大小 */
      fileSize: number;
      /** 文件大小格式化 */
      fileSizeFormat: string;
      /** 文件后缀 */
      fileSuffix: string;
      /** 显示顺序 */
      orderNum: number;
      /** 备注 */
      remark: string;
    }>;

    /** 文件操作参数 */
    type ProcessFileOperateParams = CommonType.RecordNullable<
      Pick<
        ProcessFile,
        | 'fileId'
        | 'processId'
        | 'activityId'
        | 'fileCode'
        | 'fileName'
        | 'fileType'
        | 'ossId'
        | 'fileUrl'
        | 'fileSize'
        | 'fileSuffix'
        | 'orderNum'
        | 'remark'
      >
    >;

    // ==================== 流程KPI ====================

    /** 流程KPI */
    type ProcessKpi = Common.CommonRecord<{
      /** KPI ID */
      kpiId: CommonType.IdType;
      /** 所属流程ID */
      processId: CommonType.IdType;
      /** KPI编号 */
      kpiCode: string;
      /** KPI名称 */
      kpiName: string;
      /** KPI目的 */
      kpiPurpose: string;
      /** KPI定义 */
      kpiDefinition: string;
      /** 计算公式 */
      kpiFormula: string;
      /** 单位 */
      kpiUnit: string;
      /** 目标值 */
      targetValue: string;
      /** 数据来源 */
      dataSource: string;
      /** 测量频率 */
      measureFrequency: string;
      /** 显示顺序 */
      orderNum: number;
      /** 备注 */
      remark: string;
    }>;

    /** KPI操作参数 */
    type ProcessKpiOperateParams = CommonType.RecordNullable<
      Pick<
        ProcessKpi,
        | 'kpiId'
        | 'processId'
        | 'kpiCode'
        | 'kpiName'
        | 'kpiPurpose'
        | 'kpiDefinition'
        | 'kpiFormula'
        | 'kpiUnit'
        | 'targetValue'
        | 'dataSource'
        | 'measureFrequency'
        | 'orderNum'
        | 'remark'
      >
    >;

    // ==================== 流程版本 ====================

    /** 流程版本 */
    type ProcessVersion = Common.CommonRecord<{
      /** 版本ID */
      versionId: CommonType.IdType;
      /** 所属流程ID */
      processId: CommonType.IdType;
      /** 版本号 */
      versionNum: number;
      /** 版本名称 */
      versionName: string;
      /** 快照数据 */
      snapshotData: string;
      /** 流程图数据 */
      graphData: string;
      /** 发布时间 */
      publishTime: string;
      /** 发布人ID */
      publishBy: CommonType.IdType;
      /** 发布人名称 */
      publishByName: string;
      /** 发布说明 */
      publishRemark: string;
    }>;

    // ==================== 审批管理 ====================

    /** 审批状态 */
    type ApprovalStatus = {
      /** 流程ID */
      processId: CommonType.IdType;
      /** 流程名称 */
      processName: string;
      /** 流程状态 */
      processStatus: string;
      /** 流程状态名称 */
      processStatusName: string;
      /** 工作流实例ID */
      instanceId: CommonType.IdType;
      /** 工作流状态 */
      flowStatus: string;
      /** 工作流状态名称 */
      flowStatusName: string;
      /** 当前审批节点 */
      currentNode: string;
      /** 当前审批人 */
      currentAssignee: string;
      /** 当前审批人名称 */
      currentAssigneeName: string;
      /** 提交时间 */
      submitTime: string;
      /** 提交人ID */
      submitBy: CommonType.IdType;
      /** 提交人名称 */
      submitByName: string;
      /** 是否可撤销 */
      canCancel: boolean;
      /** 是否可重新提交 */
      canResubmit: boolean;
    };

    /** 审批历史 */
    type ApprovalHistory = {
      /** 任务ID */
      taskId: CommonType.IdType;
      /** 节点名称 */
      nodeName: string;
      /** 节点编码 */
      nodeCode: string;
      /** 审批人ID */
      assigneeId: CommonType.IdType;
      /** 审批人名称 */
      assigneeName: string;
      /** 审批人头像 */
      assigneeAvatar: string;
      /** 审批动作 */
      action: string;
      /** 审批动作名称 */
      actionName: string;
      /** 审批意见 */
      comment: string;
      /** 审批时间 */
      approvalTime: string;
      /** 耗时（毫秒） */
      duration: number;
      /** 耗时格式化 */
      durationFormat: string;
    };

    // ==================== 门户首页 ====================

    /** 门户统计数据 */
    type PortalStats = {
      /** 参与流程数 */
      processCount: number;
      /** 执行角色数 */
      roleCount: number;
      /** 涉及活动数 */
      activityCount: number;
      /** 流程KPI数 */
      kpiCount: number;
      /** 已发布流程数 */
      publishedCount: number;
      /** 草稿流程数 */
      draftCount: number;
      /** 待审批流程数 */
      pendingCount: number;
      /** 我的收藏数 */
      favoriteCount: number;
      /** 最近访问数 */
      recentCount: number;
      /** 待办任务数 */
      todoCount: number;
    };

    // ==================== 流程文档 ====================

    /** 驱动规则 */
    type DriveRule = {
      /** 驱动类型 */
      driveType: string;
      /** 驱动类型名称 */
      driveTypeName: string;
      /** 驱动事件描述 */
      driveEvent: string;
      /** 时间单位 */
      driveTimeUnit: string;
      /** 时间单位名称 */
      driveTimeUnitName: string;
      /** 频率 */
      driveFrequency: number;
      /** 提醒人名称 */
      driveReminderName: string;
      /** 驱动规则描述 */
      description: string;
    };

    /** 活动详情（包含输入输出） */
    type ActivityDetail = {
      /** 活动ID */
      activityId: CommonType.IdType;
      /** 活动编号 */
      activityCode: string;
      /** 活动名称 */
      activityName: string;
      /** 执行角色名称 */
      roleName: string;
      /** 活动说明 */
      description: string;
      /** 输入说明 */
      inputDesc: string;
      /** 输出说明 */
      outputDesc: string;
      /** 办理时限 */
      timeLimit: string;
      /** 是否KCP */
      isKcp: string;
      /** KCP说明 */
      kcpDesc: string;
      /** 关联信息系统 */
      infoSystem: string;
      /** 输入列表 */
      inputs: ActivityIo[];
      /** 输出列表 */
      outputs: ActivityIo[];
      /** 显示顺序 */
      orderNum: number;
    };

    /** 文件分组 */
    type FileGroup = {
      /** 模板表单 */
      templates: ProcessFile[];
      /** 操作指导 */
      guides: ProcessFile[];
      /** 记录表单 */
      records: ProcessFile[];
      /** 操作规范 */
      specs: ProcessFile[];
    };

    /** 流程文档数据 */
    type DocumentData = {
      /** 流程ID */
      processId: CommonType.IdType;
      /** 流程编号 */
      processCode: string;
      /** 流程名称 */
      processName: string;
      /** 版本号 */
      version: number;
      /** 版本名称 */
      versionName: string;
      /** 流程状态 */
      processStatus: string;
      /** 流程状态名称 */
      processStatusName: string;
      /** 所属架构名称 */
      architectureName: string;
      /** 流程目的 */
      processPurpose: string;
      /** 适用范围 */
      processScope: string;
      /** 驱动规则 */
      driveRule: DriveRule;
      /** 角色职责列表 */
      roles: ProcessRole[];
      /** 流程图数据 */
      graphData: string;
      /** 活动说明列表 */
      activities: ActivityDetail[];
      /** 相关文件 */
      files: FileGroup;
      /** KPI指标列表 */
      kpis: ProcessKpi[];
      /** 责任人名称 */
      ownerName: string;
      /** 责任部门名称 */
      ownerDeptName: string;
      /** 生效日期 */
      effectiveDate: string;
      /** 失效日期 */
      expiryDate: string;
      /** 发布时间 */
      publishTime: string;
      /** 创建时间 */
      createTime: string;
      /** 更新时间 */
      updateTime: string;
    };
  }
}
