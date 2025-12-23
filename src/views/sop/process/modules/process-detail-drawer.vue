<script setup lang="ts">
import { ref, watch } from 'vue';
import {
  NDrawer, NDrawerContent, NSpin, NTabs, NTabPane,
  NDescriptions, NDescriptionsItem, NEmpty, useMessage
} from 'naive-ui';
import { fetchGetProcessFullInfo } from '@/service/api/sop/process';

/**
 * 流程详情抽屉组件
 */
defineOptions({
  name: 'ProcessDetailDrawer'
});

interface Props {
  visible: boolean;
  processId?: CommonType.IdType;
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  processId: undefined
});

const emit = defineEmits<{
  'update:visible': [value: boolean];
}>();

const message = useMessage();
const loading = ref(false);
const detailData = ref<Api.Sop.ProcessFullInfo | null>(null);

/** 加载详情数据 */
async function loadDetail() {
  if (!props.processId) return;
  
  loading.value = true;
  try {
    const { data } = await fetchGetProcessFullInfo(props.processId);
    detailData.value = data || null;
  } catch (error) {
    console.error('加载流程详情失败:', error);
    message.error('加载流程详情失败');
  } finally {
    loading.value = false;
  }
}

/** 关闭抽屉 */
function handleClose() {
  emit('update:visible', false);
}

// 监听显示状态
watch(() => props.visible, (val) => {
  if (val && props.processId) {
    loadDetail();
  } else {
    detailData.value = null;
  }
});
</script>

<template>
  <NDrawer :show="visible" :width="600" @update:show="handleClose">
    <NDrawerContent title="流程详情" closable>
      <NSpin :show="loading">
        <template v-if="detailData">
          <NTabs type="line">
            <!-- 基本信息 -->
            <NTabPane name="basic" tab="基本信息">
              <NDescriptions :column="1" label-placement="left">
                <NDescriptionsItem label="流程编号">{{ detailData.processCode }}</NDescriptionsItem>
                <NDescriptionsItem label="流程名称">{{ detailData.processName }}</NDescriptionsItem>
                <NDescriptionsItem label="所属架构">{{ detailData.architectureName }}</NDescriptionsItem>
                <NDescriptionsItem label="流程目的">{{ detailData.processPurpose || '-' }}</NDescriptionsItem>
                <NDescriptionsItem label="适用范围">{{ detailData.processScope || '-' }}</NDescriptionsItem>
                <NDescriptionsItem label="责任人">{{ detailData.ownerName || '-' }}</NDescriptionsItem>
                <NDescriptionsItem label="责任部门">{{ detailData.ownerDeptName || '-' }}</NDescriptionsItem>
                <NDescriptionsItem label="驱动类型">{{ detailData.driveType || '-' }}</NDescriptionsItem>
                <NDescriptionsItem label="生效日期">{{ detailData.effectiveDate || '-' }}</NDescriptionsItem>
                <NDescriptionsItem label="失效日期">{{ detailData.expiryDate || '-' }}</NDescriptionsItem>
              </NDescriptions>
            </NTabPane>

            <!-- 角色 -->
            <NTabPane name="roles" tab="角色">
              <NEmpty v-if="!detailData.roles?.length" description="暂无角色" />
              <NDescriptions v-else :column="1" label-placement="left">
                <NDescriptionsItem v-for="role in detailData.roles" :key="role.roleId" :label="role.roleName">
                  {{ role.responsibility || '-' }}
                </NDescriptionsItem>
              </NDescriptions>
            </NTabPane>

            <!-- 活动 -->
            <NTabPane name="activities" tab="活动">
              <NEmpty v-if="!detailData.activities?.length" description="暂无活动" />
              <NDescriptions v-else :column="1" label-placement="left">
                <NDescriptionsItem v-for="act in detailData.activities" :key="act.activityId" :label="act.activityCode">
                  {{ act.activityName }}
                </NDescriptionsItem>
              </NDescriptions>
            </NTabPane>

            <!-- 文件 -->
            <NTabPane name="files" tab="文件">
              <NEmpty v-if="!detailData.files?.length" description="暂无文件" />
              <NDescriptions v-else :column="1" label-placement="left">
                <NDescriptionsItem v-for="file in detailData.files" :key="file.fileId" :label="file.fileCode">
                  {{ file.fileName }}
                </NDescriptionsItem>
              </NDescriptions>
            </NTabPane>

            <!-- KPI -->
            <NTabPane name="kpis" tab="KPI">
              <NEmpty v-if="!detailData.kpis?.length" description="暂无KPI" />
              <NDescriptions v-else :column="1" label-placement="left">
                <NDescriptionsItem v-for="kpi in detailData.kpis" :key="kpi.kpiId" :label="kpi.kpiName">
                  {{ kpi.kpiDefinition || '-' }}
                </NDescriptionsItem>
              </NDescriptions>
            </NTabPane>
          </NTabs>
        </template>
        <NEmpty v-else-if="!loading" description="暂无数据" />
      </NSpin>
    </NDrawerContent>
  </NDrawer>
</template>
