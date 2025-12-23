import { request } from '@/service/request';

/**
 * 获取流程分页列表
 */
export function fetchGetProcessList(params?: Api.Sop.ProcessSearchParams) {
  return request<Api.Sop.ProcessList>({
    url: '/sop/process/list',
    method: 'get',
    params
  });
}

/**
 * 获取流程详情
 */
export function fetchGetProcessDetail(processId: CommonType.IdType) {
  return request<Api.Sop.Process>({
    url: `/sop/process/${processId}`,
    method: 'get'
  });
}

/**
 * 获取流程完整信息(含角色、活动、文件、KPI)
 */
export function fetchGetProcessFullInfo(processId: CommonType.IdType) {
  return request<Api.Sop.ProcessFullInfo>({
    url: `/sop/process/${processId}/full`,
    method: 'get'
  });
}

/**
 * 新增流程
 */
export function fetchCreateProcess(data: Api.Sop.ProcessOperateParams) {
  return request<CommonType.IdType>({
    url: '/sop/process',
    method: 'post',
    data
  });
}

/**
 * 修改流程
 */
export function fetchUpdateProcess(data: Api.Sop.ProcessOperateParams) {
  return request<boolean>({
    url: '/sop/process',
    method: 'put',
    data
  });
}

/**
 * 删除流程
 */
export function fetchDeleteProcess(processIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/sop/process/${processIds.join(',')}`,
    method: 'delete'
  });
}

/**
 * 复制流程
 */
export function fetchCopyProcess(processId: CommonType.IdType) {
  return request<CommonType.IdType>({
    url: `/sop/process/${processId}/copy`,
    method: 'post'
  });
}

/**
 * 保存流程图数据
 */
export function fetchSaveProcessGraph(processId: CommonType.IdType, graphData: string) {
  return request<boolean>({
    url: `/sop/process/${processId}/graph`,
    method: 'put',
    data: { graphData }
  });
}

/**
 * 提交流程审批
 */
export function fetchSubmitProcessApproval(processId: CommonType.IdType) {
  return request<boolean>({
    url: `/sop/process/${processId}/submit`,
    method: 'post'
  });
}

/**
 * 获取流程版本历史
 */
export function fetchGetProcessVersions(processId: CommonType.IdType) {
  return request<Api.Sop.ProcessVersion[]>({
    url: `/sop/process/${processId}/versions`,
    method: 'get'
  });
}
