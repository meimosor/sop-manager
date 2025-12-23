<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import {
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NInput,
  NSelect,
  NColorPicker,
  NInputNumber,
  NButton,
  NSpace,
  NGrid,
  NGi
} from 'naive-ui';
import type { FormInst, FormRules, SelectOption } from 'naive-ui';

defineOptions({
  name: 'RoleDrawer'
});

interface Props {
  /** 是否显示 */
  show: boolean;
  /** 角色数据 */
  role?: Api.Sop.ProcessRole | null;
  /** 是否只读 */
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  show: false,
  role: null,
  readonly: false
});

const emit = defineEmits<{
  'update:show': [value: boolean];
  save: [data: Api.Sop.ProcessRoleOperateParams];
}>();

/** 表单引用 */
const formRef = ref<FormInst | null>(null);

/** 表单默认值 */
const defaultFormData: Api.Sop.ProcessRoleOperateParams = {
  roleId: undefined,
  processId: undefined,
  roleName: '',
  roleType: 'normal',
  roleCode: '',
  postIds: '',
  responsibility: '',
  orderNum: 0,
  swimlaneColor: '#E3F2FD',
  swimlaneHeight: 150
};

/** 表单数据 */
const formData = reactive<Api.Sop.ProcessRoleOperateParams>({ ...defaultFormData });

/** 抽屉标题 */
const drawerTitle = computed(() => {
  if (props.readonly) return '查看角色';
  return props.role?.roleId ? '编辑角色' : '新增角色';
});

/** 角色类型选项 */
const roleTypeOptions: SelectOption[] = [
  { label: '普通角色', value: 'normal' },
  { label: '虚拟角色', value: 'virtual' },
  { label: '公共角色', value: 'public' },
  { label: '客户角色', value: 'customer' }
];

/** 预设泳道颜色 */
const colorSwatches = [
  '#E3F2FD', '#E8F5E9', '#FFF3E0', '#F3E5F5',
  '#E0F7FA', '#FBE9E7', '#F1F8E9', '#FCE4EC'
];

/** 表单校验规则 */
const rules: FormRules = {
  roleName: [
    { required: true, message: '请输入角色名称', trigger: 'blur' }
  ],
  roleType: [
    { required: true, message: '请选择角色类型', trigger: 'change' }
  ]
};

/** 监听角色数据变化 */
watch(
  () => props.role,
  newVal => {
    if (newVal) {
      Object.assign(formData, {
        roleId: newVal.roleId,
        processId: newVal.processId,
        roleName: newVal.roleName || '',
        roleType: newVal.roleType || 'normal',
        roleCode: newVal.roleCode || '',
        postIds: newVal.postIds || '',
        responsibility: newVal.responsibility || '',
        orderNum: newVal.orderNum || 0,
        swimlaneColor: newVal.swimlaneColor || '#E3F2FD',
        swimlaneHeight: newVal.swimlaneHeight || 150
      });
    } else {
      resetForm();
    }
  },
  { immediate: true }
);

/** 重置表单 */
function resetForm() {
  Object.assign(formData, defaultFormData);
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
    emit('save', { ...formData });
    handleClose();
  } catch {
    // 校验失败
  }
}
</script>

<template>
  <NDrawer
    :show="show"
    :width="500"
    placement="right"
    @update:show="emit('update:show', $event)"
  >
    <NDrawerContent :title="drawerTitle" closable>
      <NForm
        ref="formRef"
        :model="formData"
        :rules="rules"
        :disabled="readonly"
        label-placement="left"
        label-width="80"
        class="pt-4"
      >
        <NFormItem label="角色名称" path="roleName">
          <NInput v-model:value="formData.roleName" placeholder="请输入角色名称" />
        </NFormItem>

        <NGrid :cols="2" :x-gap="16">
          <NGi>
            <NFormItem label="角色类型" path="roleType">
              <NSelect
                v-model:value="formData.roleType"
                :options="roleTypeOptions"
                placeholder="请选择"
              />
            </NFormItem>
          </NGi>
          <NGi>
            <NFormItem label="角色编码" path="roleCode">
              <NInput v-model:value="formData.roleCode" placeholder="自动生成" />
            </NFormItem>
          </NGi>
        </NGrid>

        <NFormItem label="关联岗位" path="postIds">
          <NInput v-model:value="formData.postIds" placeholder="岗位ID，多个用逗号分隔" />
        </NFormItem>

        <NFormItem label="角色职责" path="responsibility">
          <NInput
            v-model:value="formData.responsibility"
            type="textarea"
            :rows="4"
            placeholder="请输入角色职责描述"
          />
        </NFormItem>

        <NGrid :cols="2" :x-gap="16">
          <NGi>
            <NFormItem label="泳道颜色" path="swimlaneColor">
              <NColorPicker
                v-model:value="formData.swimlaneColor"
                :swatches="colorSwatches"
                :show-alpha="false"
              />
            </NFormItem>
          </NGi>
          <NGi>
            <NFormItem label="泳道高度" path="swimlaneHeight">
              <NInputNumber
                v-model:value="formData.swimlaneHeight"
                :min="80"
                :max="500"
                :step="10"
                placeholder="默认150"
              />
            </NFormItem>
          </NGi>
        </NGrid>

        <NFormItem label="显示顺序" path="orderNum">
          <NInputNumber
            v-model:value="formData.orderNum"
            :min="0"
            placeholder="数字越小越靠前"
          />
        </NFormItem>
      </NForm>

      <template #footer>
        <NSpace justify="end">
          <NButton @click="handleClose">取消</NButton>
          <NButton v-if="!readonly" type="primary" @click="handleSave">保存</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>
