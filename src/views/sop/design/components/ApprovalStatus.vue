<script setup lang="ts">
import { computed } from 'vue';
import { NTag, NSpace, NTooltip, NButton } from 'naive-ui';

defineOptions({
  name: 'ApprovalStatus'
});

interface Props {
  /** 审批状态信息 */
  status?: Api.Sop.ApprovalStatus | null;
  /** 是否显示操作按钮 */
  showActions?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  status: null,
  showActions: false
});

const emit = defineEmits<{
  /** 提交审批 */
  submit: [];
  /** 撤销审批 */
  cancel: [];
  /** 直接发布 */
  publish: [];
}>();

/** 状态标签类型映射 */
const statusTagMap: Record<string, { type: 'default' | 'info' | 'success' | 'warning' | 'error'; label: string }> = {
  draft: { type: 'default', label: '草稿' },
  pending: { type: 'warning', label: '待审批' },
  published: { type: 'success', label: '已发布' },
  archived: { type: 'info', label: '已归档' }
};

/** 获取状态标签配置 */
const statusConfig = computed(() => {
  const status = props.status?.processStatus || 'draft';
  return statusTagMap[status] || { type: 'default', label: status };
});

/** 是否可提交审批 */
const canSubmit = computed(() => {
  return props.status?.canResubmit || props.status?.processStatus === 'draft';
});

/** 是否可撤销 */
const canCancel = computed(() => {
  return props.status?.canCancel || false;
});
</script>

<template>
  <NSpace align="center" :size="12">
    <!-- 状态标签 -->
    <NTag :type="statusConfig.type" size="medium">
      {{ statusConfig.label }}
    </NTag>

    <!-- 当前审批节点 -->
    <template v-if="status?.currentNode">
      <NTooltip>
        <template #trigger>
          <span class="text-sm text-gray-500">
            当前节点：{{ status.currentNode }}
          </span>
        </template>
        <span v-if="status.currentAssigneeName">
          审批人：{{ status.currentAssigneeName }}
        </span>
      </NTooltip>
    </template>

    <!-- 操作按钮 -->
    <template v-if="showActions">
      <NButton
        v-if="canSubmit"
        type="primary"
        size="small"
        @click="emit('submit')"
      >
        提交审批
      </NButton>
      <NButton
        v-if="canCancel"
        type="warning"
        size="small"
        @click="emit('cancel')"
      >
        撤销审批
      </NButton>
      <NButton
        v-if="canSubmit"
        type="success"
        size="small"
        secondary
        @click="emit('publish')"
      >
        直接发布
      </NButton>
    </template>
  </NSpace>
</template>
