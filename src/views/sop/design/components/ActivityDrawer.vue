<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import {
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NInput,
  NSelect,
  NSwitch,
  NTabs,
  NTabPane,
  NButton,
  NSpace,
  NGrid,
  NGi
} from 'naive-ui';
import type { FormInst, FormRules, SelectOption } from 'naive-ui';
import ActivityIoTable from './ActivityIoTable.vue';

defineOptions({
  name: 'ActivityDrawer'
});

interface Props {
  /** 是否显示 */
  show: boolean;
  /** 活动数据 */
  activity?: Api.Sop.ProcessActivity | null;
  /** 角色列表 */
  roles: Api.Sop.ProcessRole[];
  /** 是否只读 */
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  show: false,
  activity: null,
  roles: () => [],
  readonly: false
});

const emit = defineEmits<{
  'update:show': [value: boolean];
  save: [data: Api.Sop.ProcessActivityOperateParams, inputs: Api.Sop.ActivityIoOperateParams[], outputs: Api.Sop.ActivityIoOperateParams[]];
}>();

/** 表单引用 */
const formRef = ref<FormInst | null>(null);

/** 当前Tab */
const activeTab = ref('basic');

/** 表单数据 */
const formData = reactive<Api.Sop.ProcessActivityOperateParams>({
  activityId: undefined,
  processId: undefined,
  activityCode: '',
  activityName: '',
  activityType: 'task',
  roleId: undefined,
  description: '',
  inputDesc: '',
  outputDesc: '',
  timeLimit: '',
  isKcp: '0',
  kcpDesc: '',
  infoSystem: '',
  nodeId: '',
  positionX: 0,
  positionY: 0,
  orderNum: 0
});

/** 输入列表 */
const inputs = ref<Api.Sop.ActivityIoOperateParams[]>([]);

/** 输出列表 */
const outputs = ref<Api.Sop.ActivityIoOperateParams[]>([]);

/** 抽屉标题 */
const drawerTitle = computed(() => {
  if (props.readonly) return '查看活动';
  return props.activity?.activityId ? '编辑活动' : '新增活动';
});

/** 角色选项 */
const roleOptions = computed<SelectOption[]>(() => {
  return props.roles.map(role => ({
    label: role.roleName,
    value: role.roleId
  }));
});

/** 活动类型选项 */
const activityTypeOptions: SelectOption[] = [
  { label: '任务', value: 'task' },
  { label: '决策', value: 'decision' },
  { label: '评审', value: 'review' },
  { label: '系统', value: 'system' }
];

/** 表单校验规则 */
const rules: FormRules = {
  activityName: [
    { required: true, message: '请输入活动名称', trigger: 'blur' }
  ],
  activityCode: [
    { required: true, message: '请输入活动编号', trigger: 'blur' }
  ]
};

/** 是否KCP */
const isKcpChecked = computed({
  get: () => formData.isKcp === '1',
  set: (val: boolean) => {
    formData.isKcp = val ? '1' : '0';
  }
});

/** 监听活动数据变化 */
watch(
  () => props.activity,
  newVal => {
    if (newVal) {
      Object.assign(formData, {
        activityId: newVal.activityId,
        processId: newVal.processId,
        activityCode: newVal.activityCode || '',
        activityName: newVal.activityName || '',
        activityType: newVal.activityType || 'task',
        roleId: newVal.roleId,
        description: newVal.description || '',
        inputDesc: newVal.inputDesc || '',
        outputDesc: newVal.outputDesc || '',
        timeLimit: newVal.timeLimit || '',
        isKcp: newVal.isKcp || '0',
        kcpDesc: newVal.kcpDesc || '',
        infoSystem: newVal.infoSystem || '',
        nodeId: newVal.nodeId || '',
        positionX: newVal.positionX || 0,
        positionY: newVal.positionY || 0,
        orderNum: newVal.orderNum || 0
      });
      // 设置输入输出
      inputs.value = (newVal.inputs || []).map(io => ({ ...io }));
      outputs.value = (newVal.outputs || []).map(io => ({ ...io }));
    } else {
      resetForm();
    }
  },
  { immediate: true }
);

/** 表单默认值 */
const defaultFormData: Api.Sop.ProcessActivityOperateParams = {
  activityId: undefined,
  processId: undefined,
  activityCode: '',
  activityName: '',
  activityType: 'task',
  roleId: undefined,
  description: '',
  inputDesc: '',
  outputDesc: '',
  timeLimit: '',
  isKcp: '0',
  kcpDesc: '',
  infoSystem: '',
  nodeId: '',
  positionX: 0,
  positionY: 0,
  orderNum: 0
};

/** 重置表单 */
function resetForm() {
  Object.assign(formData, defaultFormData);
  inputs.value = [];
  outputs.value = [];
  activeTab.value = 'basic';
}

/** 关闭抽屉 */
function handleClose() {
  emit('update:show', false);
}

/** 保存 */
async function handleSave() {
  if (props.readonly) {
    handleClose();
    return;
  }

  try {
    await formRef.value?.validate();
    emit('save', { ...formData }, [...inputs.value], [...outputs.value]);
    handleClose();
  } catch {
    // 校验失败
  }
}
</script>

<template>
  <NDrawer
    :show="show"
    :width="600"
    placement="right"
    @update:show="emit('update:show', $event)"
  >
    <NDrawerContent :title="drawerTitle" closable>
      <NTabs v-model:value="activeTab" type="line" animated>
        <!-- 基本信息 -->
        <NTabPane name="basic" tab="基本信息">
          <NForm
            ref="formRef"
            :model="formData"
            :rules="rules"
            :disabled="readonly"
            label-placement="left"
            label-width="80"
            class="pt-4"
          >
            <NGrid :cols="2" :x-gap="16">
              <NGi>
                <NFormItem label="活动编号" path="activityCode">
                  <NInput v-model:value="formData.activityCode" placeholder="自动生成" />
                </NFormItem>
              </NGi>
              <NGi>
                <NFormItem label="活动类型" path="activityType">
                  <NSelect
                    v-model:value="formData.activityType"
                    :options="activityTypeOptions"
                    placeholder="请选择"
                  />
                </NFormItem>
              </NGi>
            </NGrid>

            <NFormItem label="活动名称" path="activityName">
              <NInput v-model:value="formData.activityName" placeholder="请输入活动名称" />
            </NFormItem>

            <NFormItem label="执行角色" path="roleId">
              <NSelect
                v-model:value="formData.roleId"
                :options="roleOptions"
                placeholder="请选择执行角色"
                clearable
              />
            </NFormItem>

            <NFormItem label="活动说明" path="description">
              <NInput
                v-model:value="formData.description"
                type="textarea"
                :rows="4"
                placeholder="请输入活动说明"
              />
            </NFormItem>

            <NGrid :cols="2" :x-gap="16">
              <NGi>
                <NFormItem label="办理时限" path="timeLimit">
                  <NInput v-model:value="formData.timeLimit" placeholder="如：2小时" />
                </NFormItem>
              </NGi>
              <NGi>
                <NFormItem label="是否KCP" path="isKcp">
                  <NSwitch v-model:value="isKcpChecked" />
                </NFormItem>
              </NGi>
            </NGrid>

            <NFormItem v-if="isKcpChecked" label="KCP说明" path="kcpDesc">
              <NInput
                v-model:value="formData.kcpDesc"
                type="textarea"
                :rows="2"
                placeholder="请输入KCP说明"
              />
            </NFormItem>

            <NFormItem label="信息系统" path="infoSystem">
              <NInput v-model:value="formData.infoSystem" placeholder="关联的信息系统" />
            </NFormItem>
          </NForm>
        </NTabPane>

        <!-- 输入 -->
        <NTabPane name="input" tab="输入">
          <ActivityIoTable
            v-model:data="inputs"
            io-type="input"
            :readonly="readonly"
          />
        </NTabPane>

        <!-- 输出 -->
        <NTabPane name="output" tab="输出">
          <ActivityIoTable
            v-model:data="outputs"
            io-type="output"
            :readonly="readonly"
          />
        </NTabPane>
      </NTabs>

      <template #footer>
        <NSpace justify="end">
          <NButton @click="handleClose">取消</NButton>
          <NButton v-if="!readonly" type="primary" @click="handleSave">保存</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>
