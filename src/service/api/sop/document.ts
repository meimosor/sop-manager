import { request } from '@/service/request';

/**
 * 获取流程文档数据
 * @param processId 流程ID
 */
export function fetchDocumentData(processId: CommonType.IdType) {
  return request<Api.Sop.DocumentData>({
    url: `/sop/document/${processId}`,
    method: 'get'
  });
}

/**
 * 导出流程文档为Word格式
 * @param processId 流程ID
 */
export function exportDocumentWord(processId: CommonType.IdType) {
  return request<Blob>({
    url: `/sop/document/export/${processId}`,
    method: 'get',
    responseType: 'blob'
  });
}

/**
 * 下载Word文档
 * @param processId 流程ID
 * @param fileName 文件名
 */
export async function downloadDocumentWord(processId: CommonType.IdType, fileName: string) {
  const { data, error } = await exportDocumentWord(processId);
  if (!error && data) {
    const blob = new Blob([data], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName}_流程文档.docx`;
    link.click();
    window.URL.revokeObjectURL(url);
  }
  return { error };
}
