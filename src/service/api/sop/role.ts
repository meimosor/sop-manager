import { request } from '@/service/request';

/**
 * 获取流程下的角色列表
 */
export function fetchGetRoleList(processId: CommonType.IdType) {
  return request<Api.Sop.ProcessRole[]>({
    url: `/sop/role/list/${processId}`,
    method: 'get'
  });
}

/**
 * 获取角色详情
 */
export function fetchGetRoleDetail(roleId: CommonType.IdType) {
  return request<Api.Sop.ProcessRole>({
    url: `/sop/role/${roleId}`,
    method: 'get'
  });
}

/**
 * 新增角色
 */
export function fetchCreateRole(data: Api.Sop.ProcessRoleOperateParams) {
  return request<CommonType.IdType>({
    url: '/sop/role',
    method: 'post',
    data
  });
}

/**
 * 修改角色
 */
export function fetchUpdateRole(data: Api.Sop.ProcessRoleOperateParams) {
  return request<boolean>({
    url: '/sop/role',
    method: 'put',
    data
  });
}

/**
 * 删除角色
 */
export function fetchDeleteRole(roleIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/sop/role/${roleIds.join(',')}`,
    method: 'delete'
  });
}

/**
 * 批量保存角色（流程设计器同步）
 */
export function fetchBatchSaveRoles(processId: CommonType.IdType, roles: Api.Sop.ProcessRoleOperateParams[]) {
  return request<boolean>({
    url: `/sop/role/batch/${processId}`,
    method: 'post',
    data: roles
  });
}

/**
 * 检查角色是否被引用
 */
export function fetchCheckRoleInUse(roleId: CommonType.IdType) {
  return request<number>({
    url: `/sop/role/${roleId}/check`,
    method: 'get'
  });
}
