<script setup lang="ts">
/**
 * 属性面板
 * @description 选中节点的属性编辑面板
 */
import { ref, computed, watch } from 'vue';
import type { Node } from '@antv/x6';

const props = defineProps<{
  selectedNode: Node | null;
  processInfo: any;
  roleOptions?: { label: string; value: string }[];
}>();

const emit = defineEmits<{
  (e: 'update:node', node: Node, data: any): void;
  (e: 'update:process', data: any): void;
}>();

const activeTab = ref('basic');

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

  // 更新节点数据
  props.selectedNode.setData(formData.value);

  // 更新节点标签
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
    activeTab.value = 'basic';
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
      <!-- 无选中时显示流程属性 -->
      <template v-if="!selectedNode">
        <div class="empty-tip">
          <NEmpty description="选择节点查看属性" />
        </div>
      </template>

      <!-- 选中节点时显示节点属性 -->
      <template v-else>
        <NTabs v-model:value="activeTab" type="line" animated>
          <!-- 基本信息 -->
          <NTabPane name="basic" tab="基本信息">
            <NForm label-placement="left" label-width="80" size="small" class="property-form">
              <NFormItem label="编号">
                <NInput v-model:value="formData.code" placeholder="请输入编号" />
              </NFormItem>

              <NFormItem label="名称">
                <NInput v-model:value="formData.label" placeholder="请输入名称" />
              </NFormItem>

              <!-- 活动节点特有字段 -->
              <template v-if="isActivityNode">
                <NFormItem label="执行角色">
                  <NSelect
                    v-model:value="formData.roleId"
                    :options="roleOptions"
                    placeholder="请选择执行角色"
                    clearable
                  />
                </NFormItem>

                <NFormItem label="活动说明">
                  <NInput
                    v-model:value="formData.description"
                    type="textarea"
                    :rows="4"
                    placeholder="请输入活动说明"
                  />
                </NFormItem>

                <NFormItem label="办理时限">
                  <NInput v-model:value="formData.timeLimit" placeholder="如：2小时" />
                </NFormItem>

                <NFormItem label="KCP标识">
                  <NSwitch v-model:value="formData.isKcp" />
                  <span class="form-tip">关键合规点</span>
                </NFormItem>

                <NFormItem label="信息系统">
                  <NSelect
                    v-model:value="formData.infoSystem"
                    :options="systemOptions"
                    placeholder="请选择关联系统"
                    clearable
                  />
                </NFormItem>
              </template>
            </NForm>
          </NTabPane>

          <!-- 活动节点特有：输入输出 -->
          <NTabPane v-if="isActivityNode" name="io" tab="输入/输出">
            <div class="io-section">
              <div class="section-title">输入项</div>
              <NEmpty description="暂无输入项" size="small" />
            </div>
            <NDivider />
            <div class="io-section">
              <div class="section-title">输出项</div>
              <NEmpty description="暂无输出项" size="small" />
            </div>
          </NTabPane>

          <!-- 样式设置 -->
          <NTabPane name="style" tab="样式">
            <NForm label-placement="left" label-width="80" size="small" class="property-form">
              <NFormItem label="宽度">
                <NInputNumber
                  :value="selectedNode?.size()?.width"
                  :min="40"
                  :max="500"
                  @update:value="v => selectedNode?.resize(v || 100, selectedNode?.size()?.height || 60)"
                />
              </NFormItem>
              <NFormItem label="高度">
                <NInputNumber
                  :value="selectedNode?.size()?.height"
                  :min="30"
                  :max="500"
                  @update:value="v => selectedNode?.resize(selectedNode?.size()?.width || 100, v || 60)"
                />
              </NFormItem>
            </NForm>
          </NTabPane>
        </NTabs>
      </template>
    </NScrollbar>
  </div>
</template>

<style scoped lang="scss">
.design-property {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-left: 1px solid var(--n-border-color);
}

.property-header {
  height: 48px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid var(--n-border-color);

  .title {
    font-weight: 500;
    font-size: 14px;
  }
}

.property-content {
  flex: 1;
  padding: 16px;
}

.property-form {
  :deep(.n-form-item) {
    margin-bottom: 12px;
  }
}

.empty-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
}

.form-tip {
  margin-left: 8px;
  font-size: 12px;
  color: var(--n-text-color-3);
}

.io-section {
  .section-title {
    font-weight: 500;
    margin-bottom: 12px;
  }
}
</style>
