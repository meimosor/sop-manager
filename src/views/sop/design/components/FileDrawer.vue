<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import {
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NInput,
  NSelect,
  NInputNumber,
  NButton,
  NSpace,
  NGrid,
  NGi,
  NUpload,
  NUploadDragger,
  NText,
  NIcon
} from 'naive-ui';
import type { FormInst, FormRules, SelectOption, UploadFileInfo } from 'naive-ui';

defineOptions({
  name: 'FileDrawer'
});

interface Props {
  /** 是否显示 */
  show: boolean;
  /** 文件数据 */
  file?: Api.Sop.ProcessFile | null;
  /** 活动列表（用于关联） */
  activities?: Api.Sop.ProcessActivity[];
  /** 是否只读 */
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  show: false,
  file: null,
  activities: () => [],
  readonly: false
});

const emit = defineEmits<{
  'update:show': [value: boolean];
  save: [data: Api.Sop.ProcessFileOperateParams];
}>();

/** 表单引用 */
const formRef = ref<FormInst | null>(null);

/** 表单默认值 */
const defaultFormData: Api.Sop.ProcessFileOperateParams = {
  fileId: undefined,
  processId: undefined,
  activityId: undefined,
  fileCode: '',
  fileName: '',
  fileType: 'template',
  ossId: undefined,
  fileUrl: '',
  fileSize: 0,
  fileSuffix: '',
  orderNum: 0,
  remark: ''
};

/** 表单数据 */
const formData = reactive<Api.Sop.ProcessFileOperateParams>({ ...defaultFormData });

/** 抽屉标题 */
const drawerTitle = computed(() => {
  if (props.readonly) return '查看文件';
  return props.file?.fileId ? '编辑文件' : '新增文件';
});

/** 文件类型选项 */
const fileTypeOptions: SelectOption[] = [
  { label: '模板表单', value: 'template' },
  { label: '操作指导', value: 'guide' },
  { label: '记录表单', value: 'record' },
  { label: '操作规范', value: 'spec' }
];

/** 活动选项 */
const activityOptions = computed<SelectOption[]>(() => {
  return props.activities.map(activity => ({
    label: `${activity.activityCode} - ${activity.activityName}`,
    value: activity.activityId
  }));
});

/** 表单校验规则 */
const rules: FormRules = {
  fileName: [
    { required: true, message: '请输入文件名称', trigger: 'blur' }
  ],
  fileType: [
    { required: true, message: '请选择文件类型', trigger: 'change' }
  ]
};

/** 监听文件数据变化 */
watch(
  () => props.file,
  newVal => {
    if (newVal) {
      Object.assign(formData, {
        fileId: newVal.fileId,
        processId: newVal.processId,
        activityId: newVal.activityId,
        fileCode: newVal.fileCode || '',
        fileName: newVal.fileName || '',
        fileType: newVal.fileType || 'template',
        ossId: newVal.ossId,
        fileUrl: newVal.fileUrl || '',
        fileSize: newVal.fileSize || 0,
        fileSuffix: newVal.fileSuffix || '',
        orderNum: newVal.orderNum || 0,
        remark: newVal.remark || ''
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

/** 文件上传完成 */
function handleUploadFinish(options: { file: UploadFileInfo; event?: ProgressEvent }) {
  const response = (options.event?.target as XMLHttpRequest)?.response;
  if (response) {
    try {
      const result = JSON.parse(response);
      if (result.code === 200 && result.data) {
        formData.ossId = result.data.ossId;
        formData.fileUrl = result.data.url;
        formData.fileSize = result.data.size;
        formData.fileSuffix = result.data.fileSuffix;
        if (!formData.fileName) {
          formData.fileName = result.data.originalName;
        }
      }
    } catch {
      // 解析失败
    }
  }
  return options.file;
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
        <!-- 文件上传区域 -->
        <NFormItem v-if="!readonly && !formData.fileId" label="上传文件">
          <NUpload
            action="/resource/oss/upload"
            :max="1"
            :default-upload="true"
            @finish="handleUploadFinish"
          >
            <NUploadDragger>
              <div class="py-4">
                <NText class="text-gray-400">点击或拖拽文件到此处上传</NText>
              </div>
            </NUploadDragger>
          </NUpload>
        </NFormItem>

        <NFormItem label="文件名称" path="fileName">
          <NInput v-model:value="formData.fileName" placeholder="请输入文件名称" />
        </NFormItem>

        <NGrid :cols="2" :x-gap="16">
          <NGi>
            <NFormItem label="文件类型" path="fileType">
              <NSelect
                v-model:value="formData.fileType"
                :options="fileTypeOptions"
                placeholder="请选择"
              />
            </NFormItem>
          </NGi>
          <NGi>
            <NFormItem label="文件编号" path="fileCode">
              <NInput v-model:value="formData.fileCode" placeholder="自动生成" />
            </NFormItem>
          </NGi>
        </NGrid>

        <NFormItem label="关联活动" path="activityId">
          <NSelect
            v-model:value="formData.activityId"
            :options="activityOptions"
            placeholder="可选，关联到具体活动"
            clearable
          />
        </NFormItem>

        <NFormItem v-if="formData.fileUrl" label="文件地址">
          <NInput :value="formData.fileUrl" disabled />
        </NFormItem>

        <NFormItem label="显示顺序" path="orderNum">
          <NInputNumber
            v-model:value="formData.orderNum"
            :min="0"
            placeholder="数字越小越靠前"
          />
        </NFormItem>

        <NFormItem label="备注" path="remark">
          <NInput
            v-model:value="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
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
