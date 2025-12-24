<script setup lang="ts">
/**
 * 属性面板
 * @description 选中节点的属性编辑面板，使用折叠组件展示
 */
import { computed, ref, watch } from 'vue';
import type { Node } from '@antv/x6';

const props = defineProps<{
  selectedNode: Node | null;
  roleOptions?: { label: string; value: string }[];
}>();

const emit = defineEmits<{
  (e: 'update:node', node: Node, data: any): void;
}>();

// 展开的折叠项
const expandedNames = ref(['basic', 'style']);

// 表单数据
const formData = ref({
  code: '',
  label: '',
  roleId: null as string | null,
  description: '',
  timeLimit: '',
  isKcp: false,
  infoSystem: ''
});

// 面板标题
const panelTitle = computed(() => {
  if (!props.selectedNode) return '流程属性';
  const nodeType = props.selectedNode.shape;
  const typeNameMap: Record<string, string> = {
    'sop-activity': '活动属性',
    'sop-decision': '决策属性',
    'sop-review': '评审属性',
    'sop-role': '角色属性',
    'sop-swimlane': '泳道属性',
    'sop-start': '开始节点',
    'sop-end': '结束节点'
  };
  return typeNameMap[nodeType] || '节点属性';
});

// 是否为活动类节点
const isActivityNode = computed(() => {
  const activityTypes = ['sop-activity', 'sop-decision', 'sop-review', 'sop-system'];
  return activityTypes.includes(props.selectedNode?.shape || '');
});

// 系统选项
const systemOptions = [
  { label: 'QMS', value: 'QMS' },
  { label: 'ERP', value: 'ERP' },
  { label: 'MES', value: 'MES' },
  { label: 'OA', value: 'OA' }
];

// 初始化表单数据
const initFormData = () => {
  if (!props.selectedNode) {
    formData.value = {
      code: '',
      label: '',
      roleId: null,
      description: '',
      timeLimit: '',
      isKcp: false,
      infoSystem: ''
    };
    return;
  }

  const nodeData = props.selectedNode.getData() || {};
  formData.value = {
    code: nodeData.code || '',
    label: nodeData.label || props.selectedNode.attr('label/text') || '',
    roleId: nodeData.roleId || null,
    description: nodeData.description || '',
    timeLimit: nodeData.timeLimit || '',
    isKcp: nodeData.isKcp || false,
    infoSystem: nodeData.infoSystem || ''
  };
};

// 更新节点数据
const handleUpdate = () => {
  if (!props.selectedNode) return;
  props.selectedNode.setData(formData.value);
  if (formData.value.label) {
    props.selectedNode.attr('label/text', formData.value.label);
  }
  emit('update:node', props.selectedNode, formData.value);
};

// 监听节点变化
watch(
  () => props.selectedNode,
  () => {
    initFormData();
  },
  { immediate: true }
);

// 监听表单变化
watch(formData, handleUpdate, { deep: true });
</script>

<template>
  <div class="design-property">
    <div class="property-header">
      <span class="title">{{ panelTitle }}</span>
    </div>

    <NScrollbar class="property-content">
      <!-- 无选中时显示提示 -->
      <template v-if="!selectedNode">
        <div class="empty-tip">
          <NEmpty description="选择节点查看属性" size="small" />
        </div>
      </template>

      <!-- 选中节点时显示属性 -->
      <template v-else>
        <NCollapse v-model:expanded-names="expandedNames" class="property-collapse">
          <!-- 基本信息 -->
          <NCollapseItem title="基本信息" name="basic">
            <NCard size="small" :bordered="false" class="property-card">
              <NForm label-placement="left" label-width="70" size="small">
                <NFormItem label="编号">
                  <NInput v-model:value="formData.code" placeholder="请输入" />
                </NFormItem>
                <NFormItem label="名称">
                  <NInput v-model:value="formData.label" placeholder="请输入" />
                </NFormItem>
              </NForm>
            </NCard>
          </NCollapseItem>

          <!-- 活动配置（活动类节点特有） -->
          <NCollapseItem v-if="isActivityNode" title="活动配置" name="activity">
            <NCard size="small" :bordered="false" class="property-card">
              <NForm label-placement="left" label-width="70" size="small">
                <NFormItem label="执行角色">
                  <NSelect v-model:value="formData.roleId" :options="roleOptions" placeholder="请选择" clearable />
                </NFormItem>
                <NFormItem label="办理时限">
                  <NInput v-model:value="formData.timeLimit" placeholder="如：2小时" />
                </NFormItem>
                <NFormItem label="KCP">
                  <div class="flex items-center gap-8px">
                    <NSwitch v-model:value="formData.isKcp" size="small" />
                    <span class="text-12px text-gray-400">关键合规点</span>
                  </div>
                </NFormItem>
                <NFormItem label="信息系统">
                  <NSelect
                    v-model:value="formData.infoSystem"
                    :options="systemOptions"
                    placeholder="请选择"
                    clearable
                  />
                </NFormItem>
                <NFormItem label="活动说明">
                  <NInput v-model:value="formData.description" type="textarea" :rows="3" placeholder="请输入" />
                </NFormItem>
              </NForm>
            </NCard>
          </NCollapseItem>

          <!-- 输入/输出（活动类节点特有） -->
          <NCollapseItem v-if="isActivityNode" title="输入/输出" name="io">
            <NCard size="small" :bordered="false" class="property-card">
              <div class="io-section">
                <div class="section-label">输入项</div>
                <NEmpty description="暂无" size="tiny" />
              </div>
              <NDivider style="margin: 8px 0" />
              <div class="io-section">
                <div class="section-label">输出项</div>
                <NEmpty description="暂无" size="tiny" />
              </div>
            </NCard>
          </NCollapseItem>

          <!-- 样式设置 -->
          <NCollapseItem title="样式设置" name="style">
            <NCard size="small" :bordered="false" class="property-card">
              <NForm label-placement="left" label-width="70" size="small">
                <NFormItem label="宽度">
                  <NInputNumber
                    :value="selectedNode?.size()?.width"
                    :min="40"
                    :max="500"
                    size="small"
                    @update:value="v => selectedNode?.resize(v || 100, selectedNode?.size()?.height || 60)"
                  />
                </NFormItem>
                <NFormItem label="高度">
                  <NInputNumber
                    :value="selectedNode?.size()?.height"
                    :min="30"
                    :max="500"
                    size="small"
                    @update:value="v => selectedNode?.resize(selectedNode?.size()?.width || 100, v || 60)"
                  />
                </NFormItem>
              </NForm>
            </NCard>
          </NCollapseItem>
        </NCollapse>
      </template>
    </NScrollbar>
  </div>
</template>

<style scoped lang="scss">
.design-property {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: rgb(var(--container-bg-color));
  overflow: hidden;
}

.property-header {
  height: 48px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid var(--n-border-color);

  .title {
    font-weight: 600;
    font-size: 14px;
  }
}

.property-content {
  flex: 1;
  overflow: hidden;
  padding: 8px;
}

.property-collapse {
  :deep(.n-collapse-item) {
    margin-bottom: 4px;

    .n-collapse-item__header {
      padding: 8px 12px;
      font-size: 13px;
      font-weight: 500;
    }

    .n-collapse-item__content-inner {
      padding: 0 4px 4px;
    }
  }
}

.property-card {
  :deep(.n-card__content) {
    padding: 8px 12px !important;
  }

  :deep(.n-form-item) {
    margin-bottom: 8px;

    &:last-child {
      margin-bottom: 0;
    }

    .n-form-item-label {
      font-size: 12px;
      color: var(--n-text-color-3);
    }
  }
}

.empty-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 150px;
}

.io-section {
  .section-label {
    font-size: 12px;
    font-weight: 500;
    color: var(--n-text-color-2);
    margin-bottom: 8px;
  }
}
</style>
