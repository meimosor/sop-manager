<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useMessage } from 'naive-ui';
import type { DataTableColumn } from 'naive-ui';
import { downloadDocumentWord, fetchDocumentData } from '@/service/api/sop/document';

/**
 * SOP流程文档页面
 * @description 展示流程的完整文档，支持打印和导出Word
 */
defineOptions({
  name: 'SopDocument'
});

const route = useRoute();
const message = useMessage();

// 流程ID
const processId = computed(() => route.params.id as string);

// 加载状态
const loading = ref(false);
const exporting = ref(false);

// 文档数据
const documentData = ref<Api.Sop.DocumentData | null>(null);

// 是否有文件
const hasFiles = computed(() => {
  if (!documentData.value?.files) return false;
  const { templates, guides, records, specs } = documentData.value.files;
  return (
    (templates?.length || 0) > 0 || (guides?.length || 0) > 0 || (records?.length || 0) > 0 || (specs?.length || 0) > 0
  );
});

// 角色表格列
const roleColumns: DataTableColumn<Api.Sop.ProcessRole>[] = [
  { title: '角色名称', key: 'roleName', width: 150 },
  { title: '角色类型', key: 'roleTypeName', width: 100 },
  { title: '职责描述', key: 'responsibility' }
];

// 活动表格列
const activityColumns: DataTableColumn<Api.Sop.ActivityDetail>[] = [
  { title: '编号', key: 'activityCode', width: 80 },
  { title: '活动名称', key: 'activityName', width: 150 },
  { title: '执行角色', key: 'roleName', width: 100 },
  { title: '活动说明', key: 'description' },
  { title: '办理时限', key: 'timeLimit', width: 100 }
];

// KPI表格列
const kpiColumns: DataTableColumn<Api.Sop.ProcessKpi>[] = [
  { title: '指标名称', key: 'kpiName', width: 150 },
  { title: '指标定义', key: 'kpiDefinition' },
  { title: '计算公式', key: 'kpiFormula', width: 150 },
  {
    title: '目标值',
    key: 'targetValue',
    width: 100,
    render: row => `${row.targetValue || ''}${row.kpiUnit || ''}`
  },
  { title: '测量频率', key: 'measureFrequency', width: 100 }
];

// 获取状态标签类型
function getStatusType(status: string) {
  const map: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
    draft: 'default',
    pending: 'warning',
    published: 'success',
    archived: 'info'
  };
  return map[status] || 'default';
}

// 加载文档数据
async function loadDocumentData() {
  if (!processId.value) return;

  loading.value = true;
  try {
    const { data, error } = await fetchDocumentData(processId.value);
    if (!error && data) {
      documentData.value = data;
    }
  } catch {
    message.error('加载文档数据失败');
  } finally {
    loading.value = false;
  }
}

// 导出Word
async function handleExportWord() {
  if (!documentData.value) return;

  exporting.value = true;
  try {
    const { error } = await downloadDocumentWord(processId.value, documentData.value.processName);
    if (!error) {
      message.success('导出成功');
    } else {
      message.error('导出失败');
    }
  } catch {
    message.error('导出失败');
  } finally {
    exporting.value = false;
  }
}

// 打印文档
function handlePrint() {
  window.print();
}

onMounted(() => {
  loadDocumentData();
});
</script>

<template>
  <div class="sop-document">
    <!-- 工具栏 -->
    <div class="document-toolbar no-print">
      <NSpace>
        <NButton type="primary" :loading="exporting" @click="handleExportWord">
          <template #icon>
            <icon-local icon="carbon:document-export" />
          </template>
          导出Word
        </NButton>
        <NButton @click="handlePrint">
          <template #icon>
            <icon-local icon="carbon:printer" />
          </template>
          打印
        </NButton>
      </NSpace>
    </div>

    <!-- 文档内容 -->
    <NSpin :show="loading">
      <div v-if="documentData" class="document-content">
        <!-- 文档标题 -->
        <div class="document-title">{{ documentData.processName }}</div>

        <!-- 基本信息表格 -->
        <table class="info-table">
          <tr>
            <td class="label">流程编号</td>
            <td>{{ documentData.processCode }}</td>
            <td class="label">版本</td>
            <td>{{ documentData.versionName }}</td>
          </tr>
          <tr>
            <td class="label">责任人</td>
            <td>{{ documentData.ownerName || '-' }}</td>
            <td class="label">责任部门</td>
            <td>{{ documentData.ownerDeptName || '-' }}</td>
          </tr>
          <tr>
            <td class="label">生效日期</td>
            <td>{{ documentData.effectiveDate || '-' }}</td>
            <td class="label">状态</td>
            <td>
              <NTag :type="getStatusType(documentData.processStatus)" size="small">
                {{ documentData.processStatusName }}
              </NTag>
            </td>
          </tr>
        </table>

        <!-- 1. 流程目的 -->
        <div class="section">
          <div class="section-title">1. 流程目的</div>
          <div class="section-content">{{ documentData.processPurpose || '无' }}</div>
        </div>

        <!-- 2. 适用范围 -->
        <div class="section">
          <div class="section-title">2. 适用范围</div>
          <div class="section-content">{{ documentData.processScope || '无' }}</div>
        </div>

        <!-- 3. 驱动规则 -->
        <div class="section">
          <div class="section-title">3. 驱动规则</div>
          <div class="section-content">
            <template v-if="documentData.driveRule">
              <p>
                <strong>驱动类型：</strong>
                {{ documentData.driveRule.driveTypeName }}
              </p>
              <p v-if="documentData.driveRule.description">{{ documentData.driveRule.description }}</p>
            </template>
            <template v-else>无</template>
          </div>
        </div>

        <!-- 4. 角色职责 -->
        <div class="section">
          <div class="section-title">4. 角色职责</div>
          <div class="section-content">
            <NDataTable
              v-if="documentData.roles && documentData.roles.length > 0"
              :columns="roleColumns"
              :data="documentData.roles"
              :bordered="true"
              size="small"
            />
            <div v-else class="empty-text">暂无角色信息</div>
          </div>
        </div>

        <!-- 5. 活动说明 -->
        <div class="section">
          <div class="section-title">5. 活动说明</div>
          <div class="section-content">
            <NDataTable
              v-if="documentData.activities && documentData.activities.length > 0"
              :columns="activityColumns"
              :data="documentData.activities"
              :bordered="true"
              size="small"
            />
            <div v-else class="empty-text">暂无活动信息</div>
          </div>
        </div>

        <!-- 6. 相关文件 -->
        <div class="section">
          <div class="section-title">6. 相关文件</div>
          <div class="section-content">
            <template v-if="hasFiles && documentData.files">
              <!-- 模板表单 -->
              <div v-if="documentData.files.templates?.length" class="file-group">
                <div class="file-group-title">● 模板表单：</div>
                <ul class="file-list">
                  <li v-for="file in documentData.files.templates" :key="file.fileId">
                    {{ file.fileCode }} {{ file.fileName }}
                  </li>
                </ul>
              </div>
              <!-- 操作指导 -->
              <div v-if="documentData.files.guides?.length" class="file-group">
                <div class="file-group-title">● 操作指导：</div>
                <ul class="file-list">
                  <li v-for="file in documentData.files.guides" :key="file.fileId">
                    {{ file.fileCode }} {{ file.fileName }}
                  </li>
                </ul>
              </div>
              <!-- 记录表单 -->
              <div v-if="documentData.files.records?.length" class="file-group">
                <div class="file-group-title">● 记录表单：</div>
                <ul class="file-list">
                  <li v-for="file in documentData.files.records" :key="file.fileId">
                    {{ file.fileCode }} {{ file.fileName }}
                  </li>
                </ul>
              </div>
              <!-- 操作规范 -->
              <div v-if="documentData.files.specs?.length" class="file-group">
                <div class="file-group-title">● 操作规范：</div>
                <ul class="file-list">
                  <li v-for="file in documentData.files.specs" :key="file.fileId">
                    {{ file.fileCode }} {{ file.fileName }}
                  </li>
                </ul>
              </div>
            </template>
            <div v-else class="empty-text">暂无相关文件</div>
          </div>
        </div>

        <!-- 7. KPI指标 -->
        <div class="section">
          <div class="section-title">7. KPI指标</div>
          <div class="section-content">
            <NDataTable
              v-if="documentData.kpis && documentData.kpis.length > 0"
              :columns="kpiColumns"
              :data="documentData.kpis"
              :bordered="true"
              size="small"
            />
            <div v-else class="empty-text">暂无KPI指标</div>
          </div>
        </div>
      </div>

      <NEmpty v-else description="暂无文档数据" />
    </NSpin>
  </div>
</template>

<style scoped>
.sop-document {
  padding: 16px;
  background: #fff;
  min-height: 100%;
}

.document-toolbar {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e0e0e0;
}

.document-content {
  max-width: 900px;
  margin: 0 auto;
}

.document-title {
  text-align: center;
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 24px;
  color: #333;
}

.info-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 24px;
}

.info-table td {
  border: 1px solid #e0e0e0;
  padding: 8px 12px;
}

.info-table .label {
  background: #f5f5f5;
  font-weight: 500;
  width: 100px;
}

.section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid #1890ff;
}

.section-content {
  padding-left: 16px;
  line-height: 1.8;
  color: #666;
}

.empty-text {
  color: #999;
  font-style: italic;
}

.file-group {
  margin-bottom: 12px;
}

.file-group-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.file-list {
  margin: 0;
  padding-left: 24px;
}

.file-list li {
  margin-bottom: 4px;
}

/* 打印样式 */
@media print {
  .no-print {
    display: none !important;
  }

  .sop-document {
    padding: 0;
  }

  .document-content {
    max-width: 100%;
  }

  .section {
    page-break-inside: avoid;
  }
}
</style>
