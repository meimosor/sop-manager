<script setup lang="ts">
import { computed, h } from 'vue';
import { NButton, NDataTable, NSpace, NTag, NPopconfirm, NIcon } from 'naive-ui';
import type { DataTableColumns } from 'naive-ui';

defineOptions({
  name: 'FileTable'
});

interface Props {
  /** 文件列表 */
  files: Api.Sop.ProcessFile[];
  /** 是否只读 */
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  files: () => [],
  readonly: false
});

const emit = defineEmits<{
  /** 编辑文件 */
  edit: [file: Api.Sop.ProcessFile];
  /** 删除文件 */
  delete: [fileId: CommonType.IdType];
  /** 预览文件 */
  preview: [file: Api.Sop.ProcessFile];
  /** 下载文件 */
  download: [file: Api.Sop.ProcessFile];
}>();

/** 文件类型标签配置 */
const fileTypeTagMap: Record<string, { type: 'default' | 'info' | 'success' | 'warning' | 'error'; label: string }> = {
  template: { type: 'info', label: '模板表单' },
  guide: { type: 'success', label: '操作指导' },
  record: { type: 'warning', label: '记录表单' },
  spec: { type: 'default', label: '操作规范' }
};

/** 获取文件类型标签 */
function getFileTypeTag(fileType: string) {
  const config = fileTypeTagMap[fileType] || { type: 'default', label: fileType };
  return h(NTag, { type: config.type, size: 'small' }, { default: () => config.label });
}

/** 获取文件图标 */
function getFileIcon(suffix: string): string {
  const iconMap: Record<string, string> = {
    pdf: '📄',
    doc: '📝',
    docx: '📝',
    xls: '📊',
    xlsx: '📊',
    ppt: '📽️',
    pptx: '📽️',
    jpg: '🖼️',
    jpeg: '🖼️',
    png: '🖼️',
    gif: '🖼️',
    zip: '📦',
    rar: '📦'
  };
  return iconMap[suffix?.toLowerCase()] || '📎';
}

/** 表格列定义 */
const columns = computed<DataTableColumns<Api.Sop.ProcessFile>>(() => {
  const cols: DataTableColumns<Api.Sop.ProcessFile> = [
    {
      title: '序号',
      key: 'orderNum',
      width: 60,
      align: 'center'
    },
    {
      title: '文件编号',
      key: 'fileCode',
      width: 100
    },
    {
      title: '文件名称',
      key: 'fileName',
      ellipsis: { tooltip: true },
      render: row => (
        <span>
          {getFileIcon(row.fileSuffix || '')} {row.fileName}
        </span>
      )
    },
    {
      title: '文件类型',
      key: 'fileType',
      width: 100,
      align: 'center',
      render: row => getFileTypeTag(row.fileType || '')
    },
    {
      title: '文件大小',
      key: 'fileSizeFormat',
      width: 100,
      align: 'right',
      render: row => row.fileSizeFormat || '-'
    },
    {
      title: '关联活动',
      key: 'activityName',
      width: 150,
      ellipsis: { tooltip: true },
      render: row => row.activityName || '-'
    }
  ];

  // 操作列
  cols.push({
    title: '操作',
    key: 'actions',
    width: props.readonly ? 100 : 150,
    align: 'center',
    render: row => (
      <NSpace justify="center" size="small">
        {row.fileUrl && (
          <NButton
            text
            type="info"
            size="small"
            onClick={() => emit('preview', row)}
          >
            预览
          </NButton>
        )}
        {row.fileUrl && (
          <NButton
            text
            type="primary"
            size="small"
            onClick={() => emit('download', row)}
          >
            下载
          </NButton>
        )}
        {!props.readonly && (
          <>
            <NButton
              text
              type="primary"
              size="small"
              onClick={() => emit('edit', row)}
            >
              编辑
            </NButton>
            <NPopconfirm onPositiveClick={() => emit('delete', row.fileId)}>
              {{
                trigger: () => (
                  <NButton text type="error" size="small">
                    删除
                  </NButton>
                ),
                default: () => '确定删除该文件吗？'
              }}
            </NPopconfirm>
          </>
        )}
      </NSpace>
    )
  });

  return cols;
});

/** 表格行Key */
function rowKey(row: Api.Sop.ProcessFile) {
  return row.fileId;
}
</script>

<template>
  <NDataTable
    :columns="columns"
    :data="files"
    :row-key="rowKey"
    :bordered="false"
    :single-line="false"
    size="small"
    flex-height
    class="h-full"
  />
</template>
