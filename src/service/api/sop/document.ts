import axios from 'axios';
import { request } from '@/service/request';
import { localStg } from '@/utils/storage';
import { getServiceBaseURL } from '@/utils/service';

const isHttpProxy = import.meta.env.DEV && import.meta.env.VITE_HTTP_PROXY === 'Y';
const { baseURL } = getServiceBaseURL(import.meta.env, isHttpProxy);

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
export async function exportDocumentWord(processId: CommonType.IdType) {
  const token = localStg.get('token');
  const response = await axios({
    url: `${baseURL}/sop/document/export/${processId}`,
    method: 'get',
    responseType: 'blob',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      Clientid: import.meta.env.VITE_APP_CLIENT_ID
    }
  });
  return { data: response.data as Blob, error: null };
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
