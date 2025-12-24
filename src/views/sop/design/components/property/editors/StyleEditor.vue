<script setup lang="ts">
/**
 * 样式编辑器
 * @description 编辑节点的样式属性（颜色、边框、字体）- 紧凑布局版
 */
import { ref, watch } from 'vue';
import { themeColors } from '../../common/theme';

const props = defineProps<{
  /** 选中的节点 */
  node: any;
}>();

const emit = defineEmits<{
  (e: 'update', data: { key: string; value: any }): void;
}>();

/** 表单数据 */
const formData = ref({
  fillColor: '#e6f7ff',
  fillOpacity: 1,
  strokeColor: '#1890ff',
  strokeWidth: 2,
  strokeStyle: 'solid' as 'solid' | 'dashed' | 'dotted',
  fontSize: 12,
  fontColor: '#333333',
  fontBold: false
});

/** 边框样式选项 */
const strokeStyleOptions = [
  { label: '实线', value: 'solid' },
  { label: '虚线', value: 'dashed' },
  { label: '点线', value: 'dotted' }
];

/** 预设颜色 */
const presetColors = [
  themeColors.primary,
  themeColors.success,
  themeColors.warning,
  themeColors.error,
  themeColors.purple,
  themeColors.cyan,
  themeColors.magenta,
  themeColors.blue,
  themeColors.lime,
  '#8c8c8c'
];

/** 监听节点变化，同步数据 */
watch(
  () => props.node,
  node => {
    if (node) {
      const bodyAttrs = node.getAttrByPath('body') || {};
      const labelAttrs = node.getAttrByPath('label') || {};

      formData.value = {
        fillColor: bodyAttrs.fill || '#e6f7ff',
        fillOpacity: bodyAttrs.fillOpacity ?? 1,
        strokeColor: bodyAttrs.stroke || '#1890ff',
        strokeWidth: bodyAttrs.strokeWidth || 2,
        strokeStyle: bodyAttrs.strokeDasharray ? 'dashed' : 'solid',
        fontSize: labelAttrs.fontSize || 12,
        fontColor: labelAttrs.fill || '#333333',
        fontBold: labelAttrs.fontWeight === 'bold'
      };
    }
  },
  { immediate: true, deep: true }
);

/** 更新填充颜色 */
const updateFillColor = (color: string) => {
  if (props.node) {
    props.node.setAttrByPath('body/fill', color);
    emit('update', { key: 'fillColor', value: color });
  }
};

/** 更新填充透明度 */
const updateFillOpacity = () => {
  if (props.node) {
    props.node.setAttrByPath('body/fillOpacity', formData.value.fillOpacity);
    emit('update', { key: 'fillOpacity', value: formData.value.fillOpacity });
  }
};

/** 更新边框颜色 */
const updateStrokeColor = (color: string) => {
  if (props.node) {
    props.node.setAttrByPath('body/stroke', color);
    emit('update', { key: 'strokeColor', value: color });
  }
};

/** 更新边框宽度 */
const updateStrokeWidth = () => {
  if (props.node) {
    props.node.setAttrByPath('body/strokeWidth', formData.value.strokeWidth);
    emit('update', { key: 'strokeWidth', value: formData.value.strokeWidth });
  }
};

/** 更新边框样式 */
const updateStrokeStyle = () => {
  if (props.node) {
    const dasharray =
      formData.value.strokeStyle === 'dashed' ? '5,3' : formData.value.strokeStyle === 'dotted' ? '2,2' : '';
    props.node.setAttrByPath('body/strokeDasharray', dasharray || null);
    emit('update', { key: 'strokeStyle', value: formData.value.strokeStyle });
  }
};

/** 更新字体大小 */
const updateFontSize = () => {
  if (props.node) {
    props.node.setAttrByPath('label/fontSize', formData.value.fontSize);
    emit('update', { key: 'fontSize', value: formData.value.fontSize });
  }
};

/** 更新字体颜色 */
const updateFontColor = (color: string) => {
  if (props.node) {
    props.node.setAttrByPath('label/fill', color);
    emit('update', { key: 'fontColor', value: color });
  }
};

/** 更新字体加粗 */
const updateFontBold = () => {
  if (props.node) {
    props.node.setAttrByPath('label/fontWeight', formData.value.fontBold ? 'bold' : 'normal');
    emit('update', { key: 'fontBold', value: formData.value.fontBold });
  }
};

/** 恢复默认样式 */
const resetStyle = () => {
  formData.value = {
    fillColor: '#e6f7ff',
    fillOpacity: 1,
    strokeColor: '#1890ff',
    strokeWidth: 2,
    strokeStyle: 'solid',
    fontSize: 12,
    fontColor: '#333333',
    fontBold: false
  };
  if (props.node) {
    props.node.setAttrByPath('body/fill', formData.value.fillColor);
    props.node.setAttrByPath('body/fillOpacity', formData.value.fillOpacity);
    props.node.setAttrByPath('body/stroke', formData.value.strokeColor);
    props.node.setAttrByPath('body/strokeWidth', formData.value.strokeWidth);
    props.node.setAttrByPath('body/strokeDasharray', null);
    props.node.setAttrByPath('label/fontSize', formData.value.fontSize);
    props.node.setAttrByPath('label/fill', formData.value.fontColor);
    props.node.setAttrByPath('label/fontWeight', 'normal');
  }
};
</script>

<template>
  <NScrollbar class="style-editor">
    <div class="editor-content">
      <!-- 填充 -->
      <div class="section-card">
        <div class="section-header">
          <SvgIcon icon="material-symbols:format-color-fill" :size="13" :style="{ color: themeColors.primary }" />
          <span>填充</span>
        </div>
        <div class="section-body">
          <div class="field-row">
            <span class="field-label">颜色</span>
            <NColorPicker
              v-model:value="formData.fillColor"
              :show-alpha="false"
              :swatches="presetColors"
              size="small"
              @update:value="updateFillColor"
            />
          </div>
          <div class="field-row">
            <span class="field-label">透明度</span>
            <div class="slider-row">
              <NSlider
                v-model:value="formData.fillOpacity"
                :min="0"
                :max="1"
                :step="0.1"
                :tooltip="false"
                @update:value="updateFillOpacity"
              />
              <span class="slider-value">{{ Math.round(formData.fillOpacity * 100) }}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 边框 -->
      <div class="section-card">
        <div class="section-header">
          <SvgIcon icon="material-symbols:border-style" :size="13" :style="{ color: themeColors.success }" />
          <span>边框</span>
        </div>
        <div class="section-body">
          <div class="field-row">
            <span class="field-label">颜色</span>
            <NColorPicker
              v-model:value="formData.strokeColor"
              :show-alpha="false"
              :swatches="presetColors"
              size="small"
              @update:value="updateStrokeColor"
            />
          </div>
          <div class="field-grid-2">
            <div class="form-field">
              <span class="field-label">宽度</span>
              <NInputNumber
                v-model:value="formData.strokeWidth"
                :min="0"
                :max="10"
                size="small"
                @blur="updateStrokeWidth"
              >
                <template #suffix><span class="unit">px</span></template>
              </NInputNumber>
            </div>
            <div class="form-field">
              <span class="field-label">样式</span>
              <NSelect
                v-model:value="formData.strokeStyle"
                :options="strokeStyleOptions"
                size="small"
                @update:value="updateStrokeStyle"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 字体 -->
      <div class="section-card">
        <div class="section-header">
          <SvgIcon icon="material-symbols:text-format" :size="13" :style="{ color: themeColors.warning }" />
          <span>字体</span>
        </div>
        <div class="section-body">
          <div class="field-grid-2">
            <div class="form-field">
              <span class="field-label">字号</span>
              <NInputNumber v-model:value="formData.fontSize" :min="8" :max="36" size="small" @blur="updateFontSize">
                <template #suffix><span class="unit">px</span></template>
              </NInputNumber>
            </div>
            <div class="form-field">
              <span class="field-label">加粗</span>
              <NSwitch v-model:value="formData.fontBold" size="small" @update:value="updateFontBold" />
            </div>
          </div>
          <div class="field-row">
            <span class="field-label">颜色</span>
            <NColorPicker
              v-model:value="formData.fontColor"
              :show-alpha="false"
              :swatches="presetColors"
              size="small"
              @update:value="updateFontColor"
            />
          </div>
        </div>
      </div>

      <!-- 操作 -->
      <div class="action-bar">
        <NButton size="small" quaternary @click="resetStyle">
          <template #icon><SvgIcon icon="material-symbols:restart-alt" :size="14" /></template>
          恢复默认
        </NButton>
      </div>
    </div>
  </NScrollbar>
</template>

<style scoped lang="scss">
.style-editor {
  height: 100%;
}

.editor-content {
  padding: 10px;
}

.section-card {
  margin-bottom: 10px;
  background-color: var(--n-color);
  border: 1px solid var(--n-border-color);
  border-radius: 6px;
  overflow: hidden;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  font-size: 12px;
  font-weight: 500;
  color: var(--n-text-color-1);
  background-color: var(--n-color-modal);
  border-bottom: 1px solid var(--n-border-color);
}

.section-body {
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.field-label {
  font-size: 12px;
  color: var(--n-text-color-3);
  flex-shrink: 0;
}

.field-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.slider-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  max-width: 140px;

  :deep(.n-slider) {
    flex: 1;
  }

  .slider-value {
    font-size: 11px;
    color: var(--n-text-color-2);
    min-width: 32px;
    text-align: right;
  }
}

.unit {
  font-size: 11px;
  color: var(--n-text-color-3);
}

.action-bar {
  display: flex;
  justify-content: flex-end;
}

:deep(.n-color-picker) {
  width: 90px;
}

:deep(.n-input-number),
:deep(.n-select) {
  width: 100%;
}
</style>
