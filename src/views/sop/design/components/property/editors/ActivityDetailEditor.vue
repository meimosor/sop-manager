<script setup lang="ts">
/**
 * 活动明细编辑器
 * @description 编辑活动元素的明细配置 - 紧凑布局版
 */
import { ref, watch } from 'vue';
import { type ActivityDetail, createEmptyActivityDetail } from '../types';
import { themeColors } from '../../common/theme';
import InputOutputTable from '../widgets/InputOutputTable.vue';
import SpecificationList from '../widgets/SpecificationList.vue';
import IndicatorTable from '../widgets/IndicatorTable.vue';

const props = defineProps<{
  /** 选中的节点 */
  node: any;
}>();

const emit = defineEmits<{
  (e: 'update', data: { key: string; value: any }): void;
}>();

/** 活动明细数据 */
const detailData = ref<ActivityDetail>(createEmptyActivityDetail());

/** 当前展开的面板 */
const expandedPanels = ref<string[]>(['input', 'output']);

/** 章节配置 */
const sectionConfig: Record<string, { icon: string; color: string }> = {
  input: { icon: 'material-symbols:input', color: themeColors.primary },
  output: { icon: 'material-symbols:output', color: themeColors.success },
  specification: { icon: 'material-symbols:checklist', color: themeColors.warning },
  indicator: { icon: 'material-symbols:analytics-outline', color: themeColors.purple },
  system: { icon: 'material-symbols:computer-outline', color: themeColors.cyan },
  timeLimit: { icon: 'material-symbols:schedule', color: themeColors.magenta },
  inputDesc: { icon: 'material-symbols:description-outline', color: themeColors.blue },
  outputDesc: { icon: 'material-symbols:article-outline', color: themeColors.lime },
  activityDesc: { icon: 'material-symbols:notes', color: themeColors.error }
};

/** 监听节点变化，同步数据 */
watch(
  () => props.node,
  node => {
    if (node) {
      const nodeData = node.getData() || {};
      detailData.value = {
        inputs: nodeData.inputs || [],
        outputs: nodeData.outputs || [],
        specifications: nodeData.specifications || [],
        indicators: nodeData.indicators || [],
        riskPoints: nodeData.riskPoints || [],
        systems: nodeData.systems || [],
        standards: nodeData.standards || [],
        timeLimit: nodeData.timeLimit || '',
        inputDesc: nodeData.inputDesc || '',
        outputDesc: nodeData.outputDesc || '',
        activityDesc: nodeData.activityDesc || ''
      };
    }
  },
  { immediate: true, deep: true }
);

/** 更新节点数据 */
const updateNodeData = (key: keyof ActivityDetail, value: any) => {
  if (props.node) {
    const currentData = props.node.getData() || {};
    props.node.setData({ ...currentData, [key]: value });
    emit('update', { key, value });
  }
};

/** 更新输入列表 */
const updateInputs = (data: any[]) => {
  detailData.value.inputs = data;
  updateNodeData('inputs', data);
};

/** 更新输出列表 */
const updateOutputs = (data: any[]) => {
  detailData.value.outputs = data;
  updateNodeData('outputs', data);
};

/** 更新操作规范 */
const updateSpecifications = (data: any[]) => {
  detailData.value.specifications = data;
  updateNodeData('specifications', data);
};

/** 更新指标 */
const updateIndicators = (data: any[]) => {
  detailData.value.indicators = data;
  updateNodeData('indicators', data);
};

/** 更新文本字段 */
const updateTextField = (key: 'inputDesc' | 'outputDesc' | 'activityDesc' | 'timeLimit') => {
  updateNodeData(key, detailData.value[key]);
};

/** 信息系统选项 */
const systemOptions = [
  { label: 'QMS - 质量管理系统', value: 'QMS' },
  { label: 'ERP - 企业资源计划', value: 'ERP' },
  { label: 'MES - 制造执行系统', value: 'MES' },
  { label: 'OA - 办公自动化', value: 'OA' },
  { label: 'WMS - 仓储管理系统', value: 'WMS' }
];

/** 选中的系统 */
const selectedSystems = ref<string[]>([]);

/** 监听系统选择变化 */
watch(
  () => detailData.value.systems,
  systems => {
    selectedSystems.value = systems.map(s => s.code);
  },
  { immediate: true }
);

/** 更新系统选择 */
const updateSystems = (values: string[]) => {
  const systems = values.map(code => {
    const option = systemOptions.find(o => o.value === code);
    return { code, name: option?.label.split(' - ')[1] || code };
  });
  detailData.value.systems = systems;
  updateNodeData('systems', systems);
};
</script>

<template>
  <NScrollbar class="activity-detail-editor">
    <div class="editor-content">
      <NCollapse v-model:expanded-names="expandedPanels" :accordion="false">
        <!-- 输入 -->
        <NCollapseItem name="input">
          <template #header>
            <div class="collapse-header">
              <SvgIcon :icon="sectionConfig.input.icon" :size="13" :style="{ color: sectionConfig.input.color }" />
              <span>输入</span>
            </div>
          </template>
          <template #header-extra>
            <NTag
              size="tiny"
              round
              :bordered="false"
              :color="{ color: sectionConfig.input.color + '15', textColor: sectionConfig.input.color }"
            >
              {{ detailData.inputs.length }}
            </NTag>
          </template>
          <InputOutputTable type="input" :data="detailData.inputs" @update="updateInputs" />
        </NCollapseItem>

        <!-- 输出 -->
        <NCollapseItem name="output">
          <template #header>
            <div class="collapse-header">
              <SvgIcon :icon="sectionConfig.output.icon" :size="13" :style="{ color: sectionConfig.output.color }" />
              <span>输出</span>
            </div>
          </template>
          <template #header-extra>
            <NTag
              size="tiny"
              round
              :bordered="false"
              :color="{ color: sectionConfig.output.color + '15', textColor: sectionConfig.output.color }"
            >
              {{ detailData.outputs.length }}
            </NTag>
          </template>
          <InputOutputTable type="output" :data="detailData.outputs" @update="updateOutputs" />
        </NCollapseItem>

        <!-- 操作规范 -->
        <NCollapseItem name="specification">
          <template #header>
            <div class="collapse-header">
              <SvgIcon
                :icon="sectionConfig.specification.icon"
                :size="13"
                :style="{ color: sectionConfig.specification.color }"
              />
              <span>操作规范</span>
            </div>
          </template>
          <template #header-extra>
            <NTag
              size="tiny"
              round
              :bordered="false"
              :color="{ color: sectionConfig.specification.color + '15', textColor: sectionConfig.specification.color }"
            >
              {{ detailData.specifications.length }}
            </NTag>
          </template>
          <SpecificationList :data="detailData.specifications" @update="updateSpecifications" />
        </NCollapseItem>

        <!-- 指标 -->
        <NCollapseItem name="indicator">
          <template #header>
            <div class="collapse-header">
              <SvgIcon
                :icon="sectionConfig.indicator.icon"
                :size="13"
                :style="{ color: sectionConfig.indicator.color }"
              />
              <span>指标</span>
            </div>
          </template>
          <template #header-extra>
            <NTag
              size="tiny"
              round
              :bordered="false"
              :color="{ color: sectionConfig.indicator.color + '15', textColor: sectionConfig.indicator.color }"
            >
              {{ detailData.indicators.length }}
            </NTag>
          </template>
          <IndicatorTable :data="detailData.indicators" @update="updateIndicators" />
        </NCollapseItem>

        <!-- 信息化 -->
        <NCollapseItem name="system">
          <template #header>
            <div class="collapse-header">
              <SvgIcon :icon="sectionConfig.system.icon" :size="13" :style="{ color: sectionConfig.system.color }" />
              <span>信息化</span>
            </div>
          </template>
          <NSelect
            v-model:value="selectedSystems"
            :options="systemOptions"
            multiple
            placeholder="选择关联系统"
            size="small"
            max-tag-count="responsive"
            @update:value="updateSystems"
          />
        </NCollapseItem>

        <!-- 办理时限 -->
        <NCollapseItem name="timeLimit">
          <template #header>
            <div class="collapse-header">
              <SvgIcon
                :icon="sectionConfig.timeLimit.icon"
                :size="13"
                :style="{ color: sectionConfig.timeLimit.color }"
              />
              <span>办理时限</span>
            </div>
          </template>
          <NInput
            v-model:value="detailData.timeLimit"
            placeholder="如：2个工作日内"
            size="small"
            @blur="updateTextField('timeLimit')"
          />
        </NCollapseItem>

        <!-- 输入说明 -->
        <NCollapseItem name="inputDesc">
          <template #header>
            <div class="collapse-header">
              <SvgIcon
                :icon="sectionConfig.inputDesc.icon"
                :size="13"
                :style="{ color: sectionConfig.inputDesc.color }"
              />
              <span>输入说明</span>
            </div>
          </template>
          <NInput
            v-model:value="detailData.inputDesc"
            type="textarea"
            placeholder="输入数据来源和要求"
            :rows="2"
            size="small"
            @blur="updateTextField('inputDesc')"
          />
        </NCollapseItem>

        <!-- 输出说明 -->
        <NCollapseItem name="outputDesc">
          <template #header>
            <div class="collapse-header">
              <SvgIcon
                :icon="sectionConfig.outputDesc.icon"
                :size="13"
                :style="{ color: sectionConfig.outputDesc.color }"
              />
              <span>输出说明</span>
            </div>
          </template>
          <NInput
            v-model:value="detailData.outputDesc"
            type="textarea"
            placeholder="输出数据格式和去向"
            :rows="2"
            size="small"
            @blur="updateTextField('outputDesc')"
          />
        </NCollapseItem>

        <!-- 活动说明 -->
        <NCollapseItem name="activityDesc">
          <template #header>
            <div class="collapse-header">
              <SvgIcon
                :icon="sectionConfig.activityDesc.icon"
                :size="13"
                :style="{ color: sectionConfig.activityDesc.color }"
              />
              <span>活动说明</span>
            </div>
          </template>
          <NInput
            v-model:value="detailData.activityDesc"
            type="textarea"
            placeholder="活动执行步骤和注意事项"
            :rows="3"
            size="small"
            @blur="updateTextField('activityDesc')"
          />
        </NCollapseItem>
      </NCollapse>
    </div>
  </NScrollbar>
</template>

<style scoped lang="scss">
.activity-detail-editor {
  height: 100%;
}

.editor-content {
  padding: 10px;

  :deep(.n-collapse) {
    .n-collapse-item {
      margin-bottom: 6px;
      border: 1px solid var(--n-border-color);
      border-radius: 6px;
      overflow: hidden;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .n-collapse-item__header {
      padding: 8px 10px;
      background-color: var(--n-color-modal);
      font-size: 12px;
    }

    .n-collapse-item__content-inner {
      padding: 8px 10px;
    }
  }
}

.collapse-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--n-text-color-1);
}
</style>
