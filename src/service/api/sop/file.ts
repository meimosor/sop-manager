import { request } from '@/service/request';

/**
 * 获取流程下的文件列表
 */
export function fetchGetFileList(processId: CommonType.IdType) {
  return request<Api.Sop.ProcessFile[]>({
    url: `/sop/file/list/${processId}`,
    method: 'get'
  });
}

/**
 * 按类型获取流程文件列表
 */
export function fetchGetFileListByType(processId: CommonType.IdType, fileType: string) {
  return request<Api.Sop.ProcessFile[]>({
    url: `/sop/file/list/${processId}/${fileType}`,
    method: 'get'
  });
}

/**
 * 获取文件详情
 */
export function fetchGetFileDetail(fileId: CommonType.IdType) {
  return request<Api.Sop.ProcessFile>({
    url: `/sop/file/${fileId}`,
    method: 'get'
  });
}

/**
 * 新增文件
 */
export function fetchCreateFile(data: Api.Sop.ProcessFileOperateParams) {
  return request<CommonType.IdType>({
    url: '/sop/file',
    method: 'post',
    data
  });
}

/**
 * 修改文件
 */
export function fetchUpdateFile(data: Api.Sop.ProcessFileOperateParams) {
  return request<boolean>({
    url: '/sop/file',
    method: 'put',
    data
  });
}

/**
 * 删除文件
 */
export function fetchDeleteFile(fileIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/sop/file/${fileIds.join(',')}`,
    method: 'delete'
  });
}

/**
 * 检查文件是否被引用
 */
export function fetchCheckFileInUse(fileId: CommonType.IdType) {
  return request<number>({
    url: `/sop/file/${fileId}/check`,
    method: 'get'
  });
}
