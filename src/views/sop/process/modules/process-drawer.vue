<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  NButton,
  NDatePicker,
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NGi,
  NGrid,
  NInput,
  NInputNumber,
  NSelect,
  NSpace,
  NTreeSelect,
  useMessage
} from 'naive-ui';
import type { FormInst, FormRules } from 'naive-ui';
import { fetchCreateProcess, fetchUpdateProcess } from '@/service/api/sop/process';
import { fetchGetArchitectureTreeSelect } from '@/service/api/sop/architecture';

/**
 * 流程新增/编辑抽屉
 */
defineOptions({
  name: 'ProcessDrawer'
});

interface Props {
  visible?: boolean;
  mode?: 'add' | 'edit';
  data?: Api.Sop.Process | null;
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  mode: 'add',
  data: null
});

const emit = defineEmits<{
  'update:visible': [value: boolean];
  close: [refresh?: boolean];
}>();

const message = useMessage();
const formRef = ref<FormInst | null>(null);
const loading = ref(false);
const treeLoading = ref(false);
const architectureOptions = ref<any[]>([]);

/** 默认表单数据 */
const getDefaultFormData = () => ({
  processId: undefined as CommonType.IdType | undefined,
  architectureId: undefined as CommonType.IdType | undefined,
  processCode: '',
  processName: '',
  processPurpose: '',
  processScope: '',
  ownerId: undefined as CommonType.IdType | undefined,
  ownerDeptId: undefined as CommonType.IdType | undefined,
  driveType: 'event' as Api.Sop.DriveType,
  driveEvent: '',
  driveTimeUnit: 'day' as string,
  driveFrequency: 1,
  driveReminderId: undefined as CommonType.IdType | undefined,
  effectiveDate: null as string | null,
  expiryDate: null as string | null,
  remark: ''
});

const formData = ref(getDefaultFormData());

// 驱动类型选项
const driveTypeOptions = [
  { label: '事件驱动', value: 'event' },
  { label: '时间驱动', value: 'time' },
  { label: '两者', value: 'both' }
];

// 时间单位选项
const timeUnitOptions = [
  { label: '天', value: 'day' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
  { label: '季度', value: 'quarter' },
  { label: '年', value: 'year' }
];

// 表单校验规则
const rules: FormRules = {
  architectureId: [{ required: true, type: 'number', message: '请选择所属架构', trigger: 'change' }],
  processName: [
    { required: true, message: '请输入流程名称', trigger: 'blur' },
    { max: 200, message: '流程名称长度不能超过200个字符', trigger: 'blur' }
  ],
  processCode: [{ max: 50, message: '流程编号长度不能超过50个字符', trigger: 'blur' }]
};

// 抽屉标题
const drawerTitle = computed(() => (props.mode === 'add' ? '新增流程' : '编辑流程'));

// 是否显示时间驱动字段
const showTimeDrive = computed(() => ['time', 'both'].includes(formData.value.driveType));

/** 加载架构树 */
async function loadArchitectureTree() {
  treeLoading.value = true;
  try {
    const { data } = await fetchGetArchitectureTreeSelect();
    // 直接使用后端返回的数据结构（id, label, children）
    architectureOptions.value = data || [];
  } catch {
    // 加载失败
  } finally {
    treeLoading.value = false;
  }
}

/** 初始化表单 */
function initFormData() {
  formData.value = getDefaultFormData();

  if (props.mode === 'edit' && props.data) {
    const d = props.data;
    formData.value = {
      processId: d.processId,
      architectureId: d.architectureId,
      processCode: d.processCode || '',
      processName: d.processName || '',
      processPurpose: d.processPurpose || '',
      processScope: d.processScope || '',
      ownerId: d.ownerId,
      ownerDeptId: d.ownerDeptId,
      driveType: d.driveType || 'event',
      driveEvent: d.driveEvent || '',
      driveTimeUnit: d.driveTimeUnit || 'day',
      driveFrequency: d.driveFrequency || 1,
      driveReminderId: d.driveReminderId,
      effectiveDate: d.effectiveDate || null,
      expiryDate: d.expiryDate || null,
      remark: d.remark || ''
    };
  }
}

/** 提交 */
async function handleSubmit() {
  if (loading.value) return;

  try {
    await formRef.value?.validate();
    loading.value = true;

    const submitData: Api.Sop.ProcessOperateParams = { ...formData.value };

    if (props.mode === 'add') {
      await fetchCreateProcess(submitData);
      message.success('新增成功');
    } else {
      await fetchUpdateProcess(submitData);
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

/** 关闭 */
function handleClose(refresh = false) {
  emit('update:visible', false);
  emit('close', refresh);
}

// 监听显示状态
watch(
  () => props.visible,
  val => {
    if (val) {
      loadArchitectureTree();
      initFormData();
    }
  }
);
</script>

<template>
  <NDrawer :show="visible" :width="560" :mask-closable="false" @update:show="handleClose">
    <NDrawerContent :title="drawerTitle" closable>
      <NForm
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-placement="left"
        label-width="100"
        require-mark-placement="right-hanging"
      >
        <!-- 所属架构 -->
        <NFormItem label="所属架构" path="architectureId">
          <NTreeSelect
            v-model:value="formData.architectureId"
            :options="architectureOptions"
            :loading="treeLoading"
            key-field="id"
            label-field="label"
            children-field="children"
            placeholder="请选择所属架构"
            clearable
            default-expand-all
          />
        </NFormItem>

        <!-- 流程名称 -->
        <NFormItem label="流程名称" path="processName">
          <NInput v-model:value="formData.processName" placeholder="请输入流程名称" maxlength="200" show-count />
        </NFormItem>

        <!-- 流程编号 -->
        <NFormItem label="流程编号" path="processCode">
          <NInput v-model:value="formData.processCode" placeholder="留空自动生成" maxlength="50" />
        </NFormItem>

        <!-- 流程目的 -->
        <NFormItem label="流程目的" path="processPurpose">
          <NInput v-model:value="formData.processPurpose" type="textarea" placeholder="请输入流程目的" :rows="2" />
        </NFormItem>

        <!-- 适用范围 -->
        <NFormItem label="适用范围" path="processScope">
          <NInput v-model:value="formData.processScope" type="textarea" placeholder="请输入适用范围" :rows="2" />
        </NFormItem>

        <!-- 驱动类型 -->
        <NFormItem label="驱动类型" path="driveType">
          <NSelect v-model:value="formData.driveType" :options="driveTypeOptions" placeholder="请选择驱动类型" />
        </NFormItem>

        <!-- 驱动事件 -->
        <NFormItem v-if="formData.driveType !== 'time'" label="驱动事件" path="driveEvent">
          <NInput v-model:value="formData.driveEvent" placeholder="请输入驱动事件描述" maxlength="500" />
        </NFormItem>

        <!-- 时间驱动配置 -->
        <NGrid v-if="showTimeDrive" :cols="2" :x-gap="12">
          <NGi>
            <NFormItem label="时间单位" path="driveTimeUnit">
              <NSelect v-model:value="formData.driveTimeUnit" :options="timeUnitOptions" />
            </NFormItem>
          </NGi>
          <NGi>
            <NFormItem label="频率" path="driveFrequency">
              <NInputNumber v-model:value="formData.driveFrequency" :min="1" :max="999" class="w-full" />
            </NFormItem>
          </NGi>
        </NGrid>

        <!-- 有效期 -->
        <NGrid :cols="2" :x-gap="12">
          <NGi>
            <NFormItem label="生效日期" path="effectiveDate">
              <NDatePicker
                v-model:formatted-value="formData.effectiveDate"
                type="date"
                value-format="yyyy-MM-dd"
                clearable
                class="w-full"
              />
            </NFormItem>
          </NGi>
          <NGi>
            <NFormItem label="失效日期" path="expiryDate">
              <NDatePicker
                v-model:formatted-value="formData.expiryDate"
                type="date"
                value-format="yyyy-MM-dd"
                clearable
                class="w-full"
              />
            </NFormItem>
          </NGi>
        </NGrid>

        <!-- 备注 -->
        <NFormItem label="备注" path="remark">
          <NInput
            v-model:value="formData.remark"
            type="textarea"
            placeholder="请输入备注"
            :rows="2"
            maxlength="500"
            show-count
          />
        </NFormItem>
      </NForm>

      <template #footer>
        <NSpace justify="end">
          <NButton @click="handleClose(false)">取消</NButton>
          <NButton type="primary" :loading="loading" @click="handleSubmit">确定</NButton>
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
