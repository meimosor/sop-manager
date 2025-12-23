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
  NDivider,
  NAlert,
  NTooltip
} from 'naive-ui';
import type { FormInst, FormRules, SelectOption } from 'naive-ui';

defineOptions({
  name: 'KpiDrawer'
});

interface Props {
  /** 是否显示 */
  show: boolean;
  /** KPI数据 */
  kpi?: Api.Sop.ProcessKpi | null;
  /** 是否只读 */
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  show: false,
  kpi: null,
  readonly: false
});

const emit = defineEmits<{
  'update:show': [value: boolean];
  save: [data: Api.Sop.ProcessKpiOperateParams];
}>();

/** 表单引用 */
const formRef = ref<FormInst | null>(null);

/** 表单默认值 */
const defaultFormData: Api.Sop.ProcessKpiOperateParams = {
  kpiId: undefined,
  processId: undefined,
  kpiCode: '',
  kpiName: '',
  kpiPurpose: '',
  kpiDefinition: '',
  kpiFormula: '',
  kpiUnit: '',
  targetValue: '',
  dataSource: '',
  measureFrequency: '',
  orderNum: 0,
  remark: ''
};

/** 表单数据 */
const formData = reactive<Api.Sop.ProcessKpiOperateParams>({ ...defaultFormData });

/** 抽屉标题 */
const drawerTitle = computed(() => {
  if (props.readonly) return '查看KPI指标';
  return props.kpi?.kpiId ? '编辑KPI指标' : '新增KPI指标';
});

/** 单位选项 */
const unitOptions: SelectOption[] = [
  { label: '%', value: '%' },
  { label: '个', value: '个' },
  { label: '件', value: '件' },
  { label: '次', value: '次' },
  { label: '天', value: '天' },
  { label: '小时', value: '小时' },
  { label: '分钟', value: '分钟' },
  { label: '元', value: '元' },
  { label: '万元', value: '万元' }
];

/** 测量频率选项 */
const frequencyOptions: SelectOption[] = [
  { label: '每日', value: '每日' },
  { label: '每周', value: '每周' },
  { label: '每月', value: '每月' },
  { label: '每季度', value: '每季度' },
  { label: '每年', value: '每年' },
  { label: '实时', value: '实时' },
  { label: '按需', value: '按需' }
];

/** 常用公式模板 */
const formulaTemplates: Array<{ label: string; formula: string; desc: string }> = [
  { label: '合格率', formula: '(合格数量/总数量)*100', desc: '产品合格率' },
  { label: '完成率', formula: '(完成数量/计划数量)*100', desc: '任务完成率' },
  { label: '及时率', formula: '(及时完成数/总完成数)*100', desc: '及时交付率' },
  { label: '差错率', formula: '(差错数量/总数量)*100', desc: '差错发生率' },
  { label: '平均值', formula: '总和/数量', desc: '平均值计算' }
];

/** 表单校验规则 */
const rules: FormRules = {
  kpiName: [
    { required: true, message: '请输入KPI名称', trigger: 'blur' }
  ]
};

/** 监听KPI数据变化 */
watch(
  () => props.kpi,
  newVal => {
    if (newVal) {
      Object.assign(formData, {
        kpiId: newVal.kpiId,
        processId: newVal.processId,
        kpiCode: newVal.kpiCode || '',
        kpiName: newVal.kpiName || '',
        kpiPurpose: newVal.kpiPurpose || '',
        kpiDefinition: newVal.kpiDefinition || '',
        kpiFormula: newVal.kpiFormula || '',
        kpiUnit: newVal.kpiUnit || '',
        targetValue: newVal.targetValue || '',
        dataSource: newVal.dataSource || '',
        measureFrequency: newVal.measureFrequency || '',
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

/** 应用公式模板 */
function applyFormulaTemplate(formula: string) {
  formData.kpiFormula = formula;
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
    :width="560"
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
        <NGrid :cols="2" :x-gap="16">
          <NGi>
            <NFormItem label="KPI名称" path="kpiName">
              <NInput v-model:value="formData.kpiName" placeholder="请输入KPI名称" />
            </NFormItem>
          </NGi>
          <NGi>
            <NFormItem label="KPI编号" path="kpiCode">
              <NInput v-model:value="formData.kpiCode" placeholder="自动生成" />
            </NFormItem>
          </NGi>
        </NGrid>

        <NFormItem label="KPI目的" path="kpiPurpose">
          <NInput
            v-model:value="formData.kpiPurpose"
            type="textarea"
            :rows="2"
            placeholder="请输入KPI目的，说明为什么要测量这个指标"
          />
        </NFormItem>

        <NFormItem label="KPI定义" path="kpiDefinition">
          <NInput
            v-model:value="formData.kpiDefinition"
            type="textarea"
            :rows="2"
            placeholder="请输入KPI定义，明确指标的含义和范围"
          />
        </NFormItem>

        <NDivider title-placement="left">计算公式</NDivider>

        <!-- 公式模板 -->
        <div v-if="!readonly" class="mb-3">
          <span class="text-xs text-gray-500 mr-2">常用模板：</span>
          <NSpace size="small">
            <NTooltip v-for="tpl in formulaTemplates" :key="tpl.label">
              <template #trigger>
                <NButton
                  size="tiny"
                  secondary
                  @click="applyFormulaTemplate(tpl.formula)"
                >
                  {{ tpl.label }}
                </NButton>
              </template>
              {{ tpl.desc }}：{{ tpl.formula }}
            </NTooltip>
          </NSpace>
        </div>

        <NFormItem label="计算公式" path="kpiFormula">
          <NInput
            v-model:value="formData.kpiFormula"
            type="textarea"
            :rows="2"
            placeholder="例如：(合格数量/总数量)*100"
          />
        </NFormItem>

        <NAlert v-if="formData.kpiFormula" type="info" class="mb-4">
          <template #header>公式预览</template>
          <code class="text-sm">{{ formData.kpiFormula }}</code>
        </NAlert>

        <NGrid :cols="3" :x-gap="16">
          <NGi>
            <NFormItem label="单位" path="kpiUnit">
              <NSelect
                v-model:value="formData.kpiUnit"
                :options="unitOptions"
                placeholder="选择单位"
                clearable
                filterable
                tag
              />
            </NFormItem>
          </NGi>
          <NGi>
            <NFormItem label="目标值" path="targetValue">
              <NInput v-model:value="formData.targetValue" placeholder="如：≥95" />
            </NFormItem>
          </NGi>
          <NGi>
            <NFormItem label="测量频率" path="measureFrequency">
              <NSelect
                v-model:value="formData.measureFrequency"
                :options="frequencyOptions"
                placeholder="选择频率"
                clearable
              />
            </NFormItem>
          </NGi>
        </NGrid>

        <NFormItem label="数据来源" path="dataSource">
          <NInput v-model:value="formData.dataSource" placeholder="请输入数据来源，如：ERP系统、生产报表" />
        </NFormItem>

        <NFormItem label="显示顺序" path="orderNum">
          <NInputNumber
            v-model:value="formData.orderNum"
            :min="0"
            placeholder="数字越小越靠前"
            class="w-full"
          />
        </NFormItem>

        <NFormItem label="备注" path="remark">
          <NInput
            v-model:value="formData.remark"
            type="textarea"
            :rows="2"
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
