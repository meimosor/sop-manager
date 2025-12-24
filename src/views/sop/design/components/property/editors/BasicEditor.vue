<script setup lang="ts">
/**
 * 基本属性编辑器
 * @description 编辑节点的基本属性（标签、尺寸）- 移除位置配置
 */
import { computed, ref, watch } from 'vue';
import { themeColors } from '../../common/theme';

const props = defineProps<{
  node: any;
}>();

const emit = defineEmits<{
  (e: 'update', data: { key: string; value: any }): void;
}>();

const formData = ref({
  label: '',
  width: 100,
  height: 60
});

watch(
  () => props.node,
  node => {
    if (node) {
      const size = node.getSize();
      formData.value = {
        label: node.getAttrByPath('label/text') || node.getData()?.label || '',
        width: Math.round(size.width),
        height: Math.round(size.height)
      };
    }
  },
  { immediate: true, deep: true }
);

const updateLabel = () => {
  if (props.node) {
    props.node.setAttrByPath('label/text', formData.value.label);
    props.node.setData({ ...props.node.getData(), label: formData.value.label });
    emit('update', { key: 'label', value: formData.value.label });
  }
};

const updateSize = () => {
  if (props.node) {
    props.node.resize(formData.value.width, formData.value.height);
    emit('update', { key: 'size', value: { width: formData.value.width, height: formData.value.height } });
  }
};

const nodeId = computed(() => props.node?.id || '-');
const nodeShape = computed(() => props.node?.shape || '-');
</script>

<template>
  <NScrollbar class="basic-editor">
    <div class="editor-content">
      <!-- 节点信息 -->
      <div class="section-card">
        <div class="section-header">
          <SvgIcon icon="material-symbols:info-outline" :size="14" :style="{ color: themeColors.primary }" />
          <span>节点信息</span>
        </div>
        <div class="section-body">
          <div class="info-row">
            <span class="info-label">节点ID</span>
            <NTooltip>
              <template #trigger>
                <span class="info-value id-value">{{ nodeId }}</span>
              </template>
              {{ nodeId }}
            </NTooltip>
          </div>
          <div class="info-row">
            <span class="info-label">节点类型</span>
            <span class="info-value">{{ nodeShape }}</span>
          </div>
        </div>
      </div>

      <!-- 基本属性 -->
      <div class="section-card">
        <div class="section-header">
          <SvgIcon icon="material-symbols:edit-outline" :size="14" :style="{ color: themeColors.success }" />
          <span>基本属性</span>
        </div>
        <div class="section-body">
          <div class="form-field">
            <span class="field-label">标签</span>
            <NInput
              v-model:value="formData.label"
              placeholder="请输入标签"
              size="small"
              @blur="updateLabel"
              @keyup.enter="updateLabel"
            />
          </div>
        </div>
      </div>

      <!-- 尺寸 -->
      <div class="section-card">
        <div class="section-header">
          <SvgIcon icon="material-symbols:aspect-ratio" :size="14" :style="{ color: themeColors.warning }" />
          <span>尺寸</span>
        </div>
        <div class="section-body">
          <div class="field-grid">
            <div class="form-field">
              <span class="field-label">宽度</span>
              <NInputNumber v-model:value="formData.width" :min="20" :max="1000" size="small" @blur="updateSize">
                <template #suffix><span class="unit">px</span></template>
              </NInputNumber>
            </div>
            <div class="form-field">
              <span class="field-label">高度</span>
              <NInputNumber v-model:value="formData.height" :min="2" :max="1000" size="small" @blur="updateSize">
                <template #suffix><span class="unit">px</span></template>
              </NInputNumber>
            </div>
          </div>
        </div>
      </div>
    </div>
  </NScrollbar>
</template>

<style scoped lang="scss">
.basic-editor {
  height: 100%;
}

.editor-content {
  padding: 10px;
}

.section-card {
  margin-bottom: 10px;
  background-color: var(--n-color-modal);
  border: 1px solid var(--n-border-color);
  border-radius: 6px;
  overflow: hidden;

  &:last-child {
    margin-bottom: 0;
  }
}

.section-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  font-size: 13px;
  font-weight: 500;
  color: var(--n-text-color-1);
  background-color: var(--n-color);
  border-bottom: 1px solid var(--n-border-color);
}

.section-body {
  padding: 10px;
}

.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px;
  margin-bottom: 6px;
  background-color: var(--n-color);
  border-radius: 4px;

  &:last-child {
    margin-bottom: 0;
  }
}

.info-label {
  font-size: 13px;
  color: var(--n-text-color-3);
}

.info-value {
  font-size: 13px;
  color: var(--n-text-color-2);

  &.id-value {
    max-width: 200px;
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
    cursor: pointer;

    &:hover {
      color: var(--n-primary-color);
    }
  }
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field-label {
  font-size: 13px;
  color: var(--n-text-color-3);
}

.field-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.unit {
  font-size: 12px;
  color: var(--n-text-color-3);
}

:deep(.n-input-number) {
  width: 100%;
}
</style>
