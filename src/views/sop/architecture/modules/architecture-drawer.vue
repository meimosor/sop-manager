<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { NDrawer, NDrawerContent, NForm, NFormItem, NInput, NInputNumber, NSelect, NTreeSelect, NButton, NSpace, useMessage } from 'naive-ui';
import type { FormInst, FormRules } from 'naive-ui';
import { fetchCreateArchitecture, fetchUpdateArchitecture, fetchGetArchitectureTreeSelect } from '@/service/api/sop/architecture';

/**
 * 架构新增/编辑抽屉组件
 * @description 用于新增和编辑流程架构信息
 */
defineOptions({
  name: 'ArchitectureDrawer'
});

interface Props {
  visible: boolean;
  mode: 'add' | 'edit';
  data?: Api.Sop.Architecture | null;
  parent?: Api.Sop.Architecture | null;
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  mode: 'add',
  data: null,
  parent: null
});

const emit = defineEmits<{
  'update:visible': [value: boolean];
  'close': [refresh?: boolean];
}>();

const message = useMessage();
const formRef = ref<FormInst | null>(null);
const loading = ref(false);
const treeLoading = ref(false);

/** 父级架构树数据 */
const parentTreeData = ref<any[]>([]);

/** 默认表单数据 */
const getDefaultFormData = () => ({
  architectureId: undefined as number | undefined,
  parentId: 0,
  architectureName: '',
  architectureCode: '',
  architectureType: 'folder',
  icon: '',
  iconColor: '',
  leader: undefined as number | undefined,
  orderNum: 0,
  status: '0',
  remark: ''
});

// 使用ref便于整体重置
const formData = ref(getDefaultFormData());

// 架构类型选项
const typeOptions = [
  { label: '文件夹', value: 'folder' },
  { label: '流程组', value: 'group' },
  { label: '流程', value: 'process' }
];

// 状态选项
const statusOptions = [
  { label: '正常', value: '0' },
  { label: '停用', value: '1' }
];

// 表单校验规则
const rules: FormRules = {
  architectureName: [
    { required: true, message: '请输入架构名称', trigger: 'blur' },
    { max: 100, message: '架构名称长度不能超过100个字符', trigger: 'blur' }
  ],
  architectureCode: [
    { max: 64, message: '架构编码长度不能超过64个字符', trigger: 'blur' }
  ],
  architectureType: [
    { required: true, message: '请选择架构类型', trigger: 'change' }
  ]
};

// 抽屉标题
const drawerTitle = computed(() => {
  if (props.mode === 'add') {
    return props.parent ? `新增子架构 - ${props.parent.architectureName}` : '新增架构';
  }
  return '编辑架构';
});

/** 加载父级架构树数据 */
async function loadTreeData() {
  treeLoading.value = true;
  try {
    const { data } = await fetchGetArchitectureTreeSelect();
    // 构建树结构：添加根节点作为顶级选项
    // 后端返回字段：id, label, children
    parentTreeData.value = [{
      id: 0,
      label: '根节点',
      children: data || []
    }];
  } catch (error) {
    console.error('加载架构树失败:', error);
    parentTreeData.value = [{ id: 0, label: '根节点', children: [] }];
  } finally {
    treeLoading.value = false;
  }
}

/** 初始化表单数据 */
function initFormData() {
  // 重置为默认值
  formData.value = getDefaultFormData();
  
  if (props.mode === 'edit' && props.data) {
    const d = props.data;
    formData.value = {
      architectureId: d.architectureId,
      parentId: d.parentId || 0,
      architectureName: d.architectureName,
      architectureCode: d.architectureCode || '',
      architectureType: d.architectureType || 'folder',
      icon: d.icon || '',
      iconColor: d.iconColor || '',
      leader: d.leader,
      orderNum: d.orderNum || 0,
      status: d.status || '0',
      remark: d.remark || ''
    };
  } else if (props.mode === 'add' && props.parent) {
    formData.value.parentId = props.parent.architectureId;
  }
}

/** 提交表单（含防抖） */
async function handleSubmit() {
  if (loading.value) return; // 防止重复提交
  
  try {
    await formRef.value?.validate();
    loading.value = true;
    
    const submitData: Api.Sop.ArchitectureOperateParams = {
      ...formData.value,
      parentId: formData.value.parentId || 0
    };
    
    if (props.mode === 'add') {
      await fetchCreateArchitecture(submitData);
      message.success('新增成功');
    } else {
      await fetchUpdateArchitecture(submitData);
      message.success('修改成功');
    }
    
    handleClose(true);
  } catch (error) {
    if (error !== false) {
      message.error('操作失败');
    }
  } finally {
    loading.value = false;
  }
}

/** 关闭抽屉 */
function handleClose(refresh = false) {
  emit('update:visible', false);
  emit('close', refresh);
}

// 监听显示状态
watch(() => props.visible, (val) => {
  if (val) {
    loadTreeData();
    initFormData();
  }
});
</script>

<template>
  <NDrawer
    :show="visible"
    :width="480"
    :mask-closable="false"
    @update:show="handleClose"
  >
    <NDrawerContent :title="drawerTitle" closable>
      <NForm
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-placement="left"
        label-width="100"
        require-mark-placement="right-hanging"
      >
        <!-- 父级架构 -->
        <NFormItem label="父级架构" path="parentId">
          <NTreeSelect
            v-model:value="formData.parentId"
            :options="parentTreeData"
            :loading="treeLoading"
            key-field="id"
            label-field="label"
            children-field="children"
            placeholder="请选择父级架构"
            clearable
            default-expand-all
          />
        </NFormItem>

        <!-- 架构名称 -->
        <NFormItem label="架构名称" path="architectureName">
          <NInput
            v-model:value="formData.architectureName"
            placeholder="请输入架构名称"
            maxlength="100"
            show-count
          />
        </NFormItem>

        <!-- 架构编码 -->
        <NFormItem label="架构编码" path="architectureCode">
          <NInput
            v-model:value="formData.architectureCode"
            placeholder="请输入架构编码（可选）"
            maxlength="64"
          />
        </NFormItem>

        <!-- 架构类型 -->
        <NFormItem label="架构类型" path="architectureType">
          <NSelect
            v-model:value="formData.architectureType"
            :options="typeOptions"
            placeholder="请选择架构类型"
          />
        </NFormItem>

        <!-- 图标 -->
        <NFormItem label="图标" path="icon">
          <NInput
            v-model:value="formData.icon"
            placeholder="请输入图标名称（可选）"
            maxlength="100"
          />
        </NFormItem>

        <!-- 图标颜色 -->
        <NFormItem label="图标颜色" path="iconColor">
          <NInput
            v-model:value="formData.iconColor"
            placeholder="请输入图标颜色（可选）"
            maxlength="20"
          />
        </NFormItem>

        <!-- 排序 -->
        <NFormItem label="排序" path="orderNum">
          <NInputNumber
            v-model:value="formData.orderNum"
            :min="0"
            :max="9999"
            placeholder="请输入排序号"
            class="w-full"
          />
        </NFormItem>

        <!-- 状态 -->
        <NFormItem label="状态" path="status">
          <NSelect
            v-model:value="formData.status"
            :options="statusOptions"
            placeholder="请选择状态"
          />
        </NFormItem>

        <!-- 备注 -->
        <NFormItem label="备注" path="remark">
          <NInput
            v-model:value="formData.remark"
            type="textarea"
            placeholder="请输入备注信息（可选）"
            :rows="3"
            maxlength="500"
            show-count
          />
        </NFormItem>
      </NForm>

      <!-- 底部按钮 -->
      <template #footer>
        <NSpace justify="end">
          <NButton @click="handleClose(false)">取消</NButton>
          <NButton type="primary" :loading="loading" @click="handleSubmit">
            确定
          </NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped>
.w-full {
  width: 100%;
}
</style>
