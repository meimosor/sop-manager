import { request } from '@/service/request';

/**
 * 获取流程下的活动列表
 */
export function fetchGetActivityList(processId: CommonType.IdType) {
  return request<Api.Sop.ProcessActivity[]>({
    url: `/sop/activity/list/${processId}`,
    method: 'get'
  });
}

/**
 * 获取活动详情（含输入输出）
 */
export function fetchGetActivityDetail(activityId: CommonType.IdType) {
  return request<Api.Sop.ProcessActivity>({
    url: `/sop/activity/${activityId}`,
    method: 'get'
  });
}

/**
 * 新增活动
 */
export function fetchCreateActivity(data: Api.Sop.ProcessActivityOperateParams) {
  return request<CommonType.IdType>({
    url: '/sop/activity',
    method: 'post',
    data
  });
}

/**
 * 修改活动
 */
export function fetchUpdateActivity(data: Api.Sop.ProcessActivityOperateParams) {
  return request<boolean>({
    url: '/sop/activity',
    method: 'put',
    data
  });
}

/**
 * 删除活动
 */
export function fetchDeleteActivity(activityIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/sop/activity/${activityIds.join(',')}`,
    method: 'delete'
  });
}

/**
 * 批量保存活动（流程设计器同步）
 */
export function fetchBatchSaveActivities(
  processId: CommonType.IdType,
  activities: Api.Sop.ProcessActivityOperateParams[]
) {
  return request<boolean>({
    url: `/sop/activity/batch/${processId}`,
    method: 'post',
    data: activities
  });
}

/**
 * 获取活动的输入输出列表
 */
export function fetchGetActivityIoList(activityId: CommonType.IdType) {
  return request<Api.Sop.ActivityIo[]>({
    url: `/sop/activity/${activityId}/io`,
    method: 'get'
  });
}

/**
 * 批量保存活动的输入输出
 */
export function fetchSaveActivityIo(activityId: CommonType.IdType, ioList: Api.Sop.ActivityIoOperateParams[]) {
  return request<boolean>({
    url: `/sop/activity/${activityId}/io`,
    method: 'post',
    data: ioList
  });
}
