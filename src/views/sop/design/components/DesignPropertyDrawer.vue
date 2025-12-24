<script setup lang="ts">
/**
 * 属性编辑抽屉
 * @description 双击节点时打开，编辑节点属性
 */
import { computed, ref, watch } from 'vue';
import type { Node } from '@antv/x6';

const props = defineProps<{
  visible: boolean;
  selectedNode: Node | null;
  roleOptions?: { label: string; value: string }[];
}>();

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void;
}>();

// 抽屉显示状态
const drawerVisible = computed({
  get: () => props.visible,
  set: val => emit('update:visible', val)
});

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

// 抽屉标题
const drawerTitle = computed(() => {
  if (!props.selectedNode) return '节点属性';
  const nodeType = props.selectedNode.shape;
  const typeNameMap: Record<string, string> = {
    'sop-activity': '活动属性',
    'sop-decision': '决策属性',
    'sop-system': '信息系统属性',
    'sop-role': '角色属性',
    'sop-virtual-role': '虚拟角色属性',
    'sop-public-role': '公共角色属性',
    'sop-customer': '客户属性',
    'sop-document': '文档属性',
    'sop-text-box': '文本框属性',
    'sop-interface': '接口属性',
    'sop-event': '事件属性',
    'sop-collaboration': '协作框属性'
  };
  return typeNameMap[nodeType] || '节点属性';
});

// 是否为活动类节点
const isActivityNode = computed(() => {
  const activityTypes = ['sop-activity', 'sop-decision', 'sop-system'];
  return activityTypes.includes(props.selectedNode?.shape || '');
});

// 是否为角色类节点
const isRoleNode = computed(() => {
  const roleTypes = ['sop-role', 'sop-virtual-role', 'sop-public-role', 'sop-customer'];
  return roleTypes.includes(props.selectedNode?.shape || '');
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

// 保存节点数据
const handleSave = () => {
  if (!props.selectedNode) return;

  props.selectedNode.setData(formData.value);
  if (formData.value.label) {
    props.selectedNode.attr('label/text', formData.value.label);
  }

  window.$message?.success('保存成功');
  drawerVisible.value = false;
};

// 监听节点变化
watch(
  () => props.selectedNode,
  () => {
    initFormData();
  },
  { immediate: true }
);

// 监听抽屉打开
watch(
  () => props.visible,
  val => {
    if (val) {
      initFormData();
    }
  }
);
</script>

<template>
  <NDrawer v-model:show="drawerVisible" :width="400" placement="right">
    <NDrawerContent :title="drawerTitle" closable>
      <template v-if="selectedNode">
        <NForm label-placement="left" label-width="80" size="small">
          <!-- 基本信息 -->
          <NDivider title-placement="left" style="margin: 8px 0 16px">
            <span class="text-13px">基本信息</span>
          </NDivider>

          <NFormItem label="编号">
            <NInput v-model:value="formData.code" placeholder="请输入编号" />
          </NFormItem>

          <NFormItem label="名称">
            <NInput v-model:value="formData.label" placeholder="请输入名称" />
          </NFormItem>

          <!-- 活动类节点特有配置 -->
          <template v-if="isActivityNode">
            <NDivider title-placement="left" style="margin: 16px 0">
              <span class="text-13px">活动配置</span>
            </NDivider>

            <NFormItem label="执行角色">
              <NSelect v-model:value="formData.roleId" :options="roleOptions" placeholder="请选择执行角色" clearable />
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
                placeholder="请选择信息系统"
                clearable
              />
            </NFormItem>
          </template>

          <!-- 角色类节点特有配置 -->
          <template v-if="isRoleNode">
            <NDivider title-placement="left" style="margin: 16px 0">
              <span class="text-13px">角色配置</span>
            </NDivider>

            <NFormItem label="关联岗位">
              <NSelect v-model:value="formData.roleId" :options="roleOptions" placeholder="请选择关联岗位" clearable />
            </NFormItem>
          </template>

          <!-- 说明 -->
          <NDivider title-placement="left" style="margin: 16px 0">
            <span class="text-13px">说明</span>
          </NDivider>

          <NFormItem label="描述">
            <NInput v-model:value="formData.description" type="textarea" :rows="4" placeholder="请输入描述说明" />
          </NFormItem>

          <!-- 样式设置 -->
          <NDivider title-placement="left" style="margin: 16px 0">
            <span class="text-13px">样式设置</span>
          </NDivider>

          <NFormItem label="宽度">
            <NInputNumber
              :value="selectedNode?.size()?.width"
              :min="40"
              :max="500"
              style="width: 100%"
              @update:value="v => selectedNode?.resize(v || 100, selectedNode?.size()?.height || 60)"
            />
          </NFormItem>

          <NFormItem label="高度">
            <NInputNumber
              :value="selectedNode?.size()?.height"
              :min="30"
              :max="500"
              style="width: 100%"
              @update:value="v => selectedNode?.resize(selectedNode?.size()?.width || 100, v || 60)"
            />
          </NFormItem>
        </NForm>
      </template>

      <template #footer>
        <NSpace justify="end">
          <NButton @click="drawerVisible = false">取消</NButton>
          <NButton type="primary" @click="handleSave">保存</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped lang="scss">
:deep(.n-divider__title) {
  font-weight: 500;
  color: var(--n-text-color-2);
}
</style>
