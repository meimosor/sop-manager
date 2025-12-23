import { request } from '@/service/request';

/**
 * 获取流程下的KPI列表
 */
export function fetchGetKpiList(processId: CommonType.IdType) {
  return request<Api.Sop.ProcessKpi[]>({
    url: `/sop/kpi/list/${processId}`,
    method: 'get'
  });
}

/**
 * 获取KPI详情
 */
export function fetchGetKpiDetail(kpiId: CommonType.IdType) {
  return request<Api.Sop.ProcessKpi>({
    url: `/sop/kpi/${kpiId}`,
    method: 'get'
  });
}

/**
 * 新增KPI
 */
export function fetchCreateKpi(data: Api.Sop.ProcessKpiOperateParams) {
  return request<CommonType.IdType>({
    url: '/sop/kpi',
    method: 'post',
    data
  });
}

/**
 * 修改KPI
 */
export function fetchUpdateKpi(data: Api.Sop.ProcessKpiOperateParams) {
  return request<boolean>({
    url: '/sop/kpi',
    method: 'put',
    data
  });
}

/**
 * 删除KPI
 */
export function fetchDeleteKpi(kpiIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/sop/kpi/${kpiIds.join(',')}`,
    method: 'delete'
  });
}

/**
 * 批量保存KPI
 */
export function fetchBatchSaveKpis(processId: CommonType.IdType, kpis: Api.Sop.ProcessKpiOperateParams[]) {
  return request<boolean>({
    url: `/sop/kpi/batch/${processId}`,
    method: 'post',
    data: kpis
  });
}

/**
 * 验证KPI公式
 */
export function fetchValidateFormula(formula: string) {
  return request<boolean>({
    url: '/sop/kpi/validate-formula',
    method: 'get',
    params: { formula }
  });
}
