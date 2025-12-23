import { request } from '@/service/request';

/**
 * 获取门户统计数据
 */
export function fetchPortalStats() {
  return request<Api.Sop.PortalStats>({
    url: '/sop/portal/stats',
    method: 'get'
  });
}

/**
 * 获取最近访问的流程列表
 * @param limit 限制数量
 */
export function fetchRecentProcesses(limit = 10) {
  return request<Api.Sop.Process[]>({
    url: '/sop/portal/recent',
    method: 'get',
    params: { limit }
  });
}

/**
 * 获取收藏的流程列表
 */
export function fetchFavoriteProcesses() {
  return request<Api.Sop.Process[]>({
    url: '/sop/portal/favorites',
    method: 'get'
  });
}

/**
 * 收藏流程
 * @param processId 流程ID
 */
export function addFavorite(processId: CommonType.IdType) {
  return request<void>({
    url: `/sop/portal/favorite/${processId}`,
    method: 'post'
  });
}

/**
 * 取消收藏流程
 * @param processId 流程ID
 */
export function removeFavorite(processId: CommonType.IdType) {
  return request<void>({
    url: `/sop/portal/favorite/${processId}`,
    method: 'delete'
  });
}

/**
 * 检查是否已收藏
 * @param processId 流程ID
 */
export function checkFavorite(processId: CommonType.IdType) {
  return request<boolean>({
    url: `/sop/portal/favorite/check/${processId}`,
    method: 'get'
  });
}

/**
 * 记录流程访问
 * @param processId 流程ID
 */
export function recordAccess(processId: CommonType.IdType) {
  return request<void>({
    url: `/sop/portal/access/${processId}`,
    method: 'post'
  });
}
