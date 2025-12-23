<script setup lang="ts">
import { computed } from 'vue';
import { NTimeline, NTimelineItem, NTag, NEmpty, NSpace, NAvatar, NText } from 'naive-ui';

defineOptions({
  name: 'ApprovalHistory'
});

interface Props {
  /** 审批历史列表 */
  history: Api.Sop.ApprovalHistory[];
  /** 是否加载中 */
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  history: () => [],
  loading: false
});

/** 动作标签类型映射 */
const actionTagMap: Record<string, { type: 'default' | 'info' | 'success' | 'warning' | 'error'; label: string }> = {
  pass: { type: 'success', label: '通过' },
  '2': { type: 'success', label: '通过' },
  reject: { type: 'error', label: '驳回' },
  '9': { type: 'error', label: '驳回' },
  cancel: { type: 'warning', label: '撤销' },
  '8': { type: 'warning', label: '撤销' },
  '1': { type: 'info', label: '审批中' },
  submit: { type: 'default', label: '提交' }
};

/** 获取动作标签配置 */
function getActionConfig(action: string) {
  return actionTagMap[action] || { type: 'default', label: action || '提交' };
}

/** 时间线项类型 */
function getTimelineType(action: string): 'default' | 'info' | 'success' | 'warning' | 'error' {
  const config = getActionConfig(action);
  return config.type;
}

/** 格式化时间 */
function formatTime(time: string | undefined): string {
  if (!time) return '-';
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}
</script>

<template>
  <div class="approval-history">
    <NEmpty v-if="!history.length && !loading" description="暂无审批记录" />

    <NTimeline v-else>
      <NTimelineItem
        v-for="item in history"
        :key="item.taskId"
        :type="getTimelineType(item.action)"
        :title="item.nodeName"
      >
        <template #header>
          <NSpace align="center" :size="8">
            <span class="font-medium">{{ item.nodeName }}</span>
            <NTag :type="getActionConfig(item.action).type" size="small">
              {{ getActionConfig(item.action).label }}
            </NTag>
          </NSpace>
        </template>

        <div class="mt-2">
          <!-- 审批人信息 -->
          <NSpace align="center" :size="8" class="mb-2">
            <NAvatar
              v-if="item.assigneeAvatar"
              :src="item.assigneeAvatar"
              :size="24"
              round
            />
            <NAvatar v-else :size="24" round>
              {{ item.assigneeName?.charAt(0) || '?' }}
            </NAvatar>
            <NText>{{ item.assigneeName || '系统' }}</NText>
          </NSpace>

          <!-- 审批意见 -->
          <div v-if="item.comment" class="text-sm text-gray-600 mb-2">
            {{ item.comment }}
          </div>

          <!-- 时间和耗时 -->
          <NSpace :size="16" class="text-xs text-gray-400">
            <span>{{ formatTime(item.approvalTime) }}</span>
            <span v-if="item.durationFormat">耗时：{{ item.durationFormat }}</span>
          </NSpace>
        </div>
      </NTimelineItem>
    </NTimeline>
  </div>
</template>

<style scoped>
.approval-history {
  padding: 16px;
}
</style>
