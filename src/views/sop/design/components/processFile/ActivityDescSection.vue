<script setup lang="ts">
/**
 * 活动说明章节组件
 * @description 展示从流程图自动生成的活动说明（只读）
 */
import { computed } from 'vue';
import type { ActivityDescription } from './types';

const props = defineProps<{
  /** 活动说明列表 */
  data: ActivityDescription[];
}>();

/** 表格列配置 */
const columns = [
  { title: '活动编号', key: 'activityCode', width: 80, align: 'center' as const },
  { title: '执行角色', key: 'executorRole', width: 100 },
  { title: '活动名称', key: 'activityName', width: 120 },
  { title: '活动说明', key: 'activityDesc' }
];

/** 是否有数据 */
const hasData = computed(() => props.data && props.data.length > 0);
</script>

<template>
  <div class="activity-desc-section">
    <!-- 提示信息 -->
    <NAlert type="info" :show-icon="true" class="section-alert">
      活动说明根据流程图自动生成，如需修改请在流程图中编辑对应活动节点
    </NAlert>

    <!-- 空状态 -->
    <div v-if="!hasData" class="empty-tip">
      <SvgIcon icon="material-symbols:flowsheet-outline" :size="32" />
      <span>流程图中暂无活动节点</span>
    </div>

    <!-- 活动说明表格 -->
    <NDataTable
      v-else
      :columns="columns"
      :data="data"
      :bordered="true"
      :single-line="false"
      size="small"
      :max-height="300"
    />
  </div>
</template>

<style scoped lang="scss">
.activity-desc-section {
  .section-alert {
    margin-bottom: 12px;
  }

  .empty-tip {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px;
    color: var(--n-text-color-3);
    gap: 8px;

    span {
      font-size: 13px;
    }
  }

  :deep(.n-data-table) {
    .n-data-table-th {
      font-weight: 600;
      background-color: var(--n-color-modal);
    }
  }
}
</style>
