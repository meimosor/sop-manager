import { request } from '@/service/request';

/**
 * 提交发布审批
 */
export function fetchSubmitApproval(processId: CommonType.IdType, remark?: string) {
  return request<CommonType.IdType>({
    url: `/sop/approval/submit/${processId}`,
    method: 'post',
    params: { remark }
  });
}

/**
 * 获取审批状态
 */
export function fetchGetApprovalStatus(processId: CommonType.IdType) {
  return request<Api.Sop.ApprovalStatus>({
    url: `/sop/approval/status/${processId}`,
    method: 'get'
  });
}

/**
 * 获取审批历史
 */
export function fetchGetApprovalHistory(processId: CommonType.IdType) {
  return request<Api.Sop.ApprovalHistory[]>({
    url: `/sop/approval/history/${processId}`,
    method: 'get'
  });
}

/**
 * 撤销审批
 */
export function fetchCancelApproval(processId: CommonType.IdType) {
  return request<boolean>({
    url: `/sop/approval/cancel/${processId}`,
    method: 'post'
  });
}

/**
 * 直接发布（跳过审批）
 */
export function fetchDirectPublish(processId: CommonType.IdType, remark?: string) {
  return request<CommonType.IdType>({
    url: `/sop/approval/publish/${processId}`,
    method: 'post',
    params: { remark }
  });
}
