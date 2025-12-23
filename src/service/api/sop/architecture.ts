import { request } from '@/service/request';

/**
 * 获取流程架构树列表
 */
export function fetchGetArchitectureList(params?: Api.Sop.ArchitectureSearchParams) {
  return request<Api.Sop.Architecture[]>({
    url: '/sop/architecture/list',
    method: 'get',
    params
  });
}

/**
 * 获取架构详情
 */
export function fetchGetArchitectureDetail(architectureId: CommonType.IdType) {
  return request<Api.Sop.Architecture>({
    url: `/sop/architecture/${architectureId}`,
    method: 'get'
  });
}

/**
 * 新增架构
 */
export function fetchCreateArchitecture(data: Api.Sop.ArchitectureOperateParams) {
  return request<boolean>({
    url: '/sop/architecture',
    method: 'post',
    data
  });
}

/**
 * 修改架构
 */
export function fetchUpdateArchitecture(data: Api.Sop.ArchitectureOperateParams) {
  return request<boolean>({
    url: '/sop/architecture',
    method: 'put',
    data
  });
}

/**
 * 删除架构
 */
export function fetchDeleteArchitecture(architectureId: CommonType.IdType) {
  return request<boolean>({
    url: `/sop/architecture/${architectureId}`,
    method: 'delete'
  });
}

/**
 * 获取架构下拉树
 */
export function fetchGetArchitectureTreeSelect() {
  return request<Api.Sop.Architecture[]>({
    url: '/sop/architecture/treeselect',
    method: 'get'
  });
}

/**
 * 获取架构流程混合树
 * @description 返回架构节点+流程节点的混合树，用于流程管理页面左侧树展示
 */
export function fetchGetArchitectureProcessTree() {
  return request<Api.Sop.ArchitectureProcessTreeNode[]>({
    url: '/sop/architecture/process-tree',
    method: 'get'
  });
}
