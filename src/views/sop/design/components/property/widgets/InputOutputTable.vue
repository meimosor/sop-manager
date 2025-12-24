<script setup lang="ts">
/**
 * 输入输出表格组件
 * @description 管理活动的输入/输出项 - 紧凑布局版
 */
import { computed, ref, watch } from 'vue';
import type { InputItem, OutputItem } from '../types';
import { themeColors } from '../../common/theme';

const props = defineProps<{
  /** 表格类型 */
  type: 'input' | 'output';
  /** 数据列表 */
  data: InputItem[] | OutputItem[];
}>();

const emit = defineEmits<{
  (e: 'update', data: InputItem[] | OutputItem[]): void;
}>();

/** 本地数据 */
const localData = ref<any[]>([]);

/** 监听数据变化 */
watch(
  () => props.data,
  val => {
    localData.value = val ? [...val] : [];
  },
  { immediate: true, deep: true }
);

/** 配置 */
const config = computed(() => ({
  icon: props.type === 'input' ? 'material-symbols:input' : 'material-symbols:output',
  color: props.type === 'input' ? themeColors.primary : themeColors.success,
  label: props.type === 'input' ? '输入' : '输出',
  thirdCol: props.type === 'input' ? '来源' : '去向',
  thirdKey: props.type === 'input' ? 'source' : 'target'
}));

/** 添加行 */
const addRow = () => {
  const newItem =
    props.type === 'input'
      ? { id: Date.now().toString(), code: '', name: '', source: '' }
      : { id: Date.now().toString(), code: '', name: '', target: '' };
  localData.value.push(newItem);
  emit('update', localData.value);
};

/** 删除行 */
const removeRow = (index: number) => {
  localData.value.splice(index, 1);
  emit('update', localData.value);
};

/** 更新数据 */
const updateData = () => {
  emit('update', localData.value);
};
</script>

<template>
  <div class="input-output-table">
    <!-- 空状态 -->
    <div v-if="localData.length === 0" class="empty-state">
      <SvgIcon :icon="config.icon" :size="20" :style="{ color: config.color }" />
      <span>暂无{{ config.label }}项</span>
    </div>

    <!-- 数据列表 -->
    <div v-else class="data-list">
      <div v-for="(item, index) in localData" :key="item.id || index" class="data-item">
        <div class="item-header">
          <span class="item-index" :style="{ backgroundColor: config.color + '15', color: config.color }">
            {{ index + 1 }}
          </span>
          <NButton size="tiny" quaternary type="error" @click="removeRow(index)">
            <template #icon><SvgIcon icon="material-symbols:close" :size="12" /></template>
          </NButton>
        </div>
        <div class="item-fields">
          <div class="field-row">
            <NInput v-model:value="item.code" placeholder="编号" size="small" class="code-input" @blur="updateData" />
            <NInput v-model:value="item.name" placeholder="名称" size="small" @blur="updateData" />
          </div>
          <NInput
            v-model:value="item[config.thirdKey]"
            :placeholder="config.thirdCol"
            size="small"
            @blur="updateData"
          />
        </div>
      </div>
    </div>

    <!-- 添加按钮 -->
    <NButton size="small" dashed block @click="addRow">
      <template #icon><SvgIcon icon="material-symbols:add" :size="14" /></template>
      添加{{ config.label }}
    </NButton>
  </div>
</template>

<style scoped lang="scss">
.input-output-table {
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 16px;
    margin-bottom: 8px;
    background-color: var(--n-color-modal);
    border-radius: 4px;
    border: 1px dashed var(--n-border-color);
    gap: 6px;

    span {
      font-size: 12px;
      color: var(--n-text-color-3);
    }
  }

  .data-list {
    margin-bottom: 8px;
  }

  .data-item {
    padding: 8px;
    margin-bottom: 6px;
    background-color: var(--n-color-modal);
    border-radius: 4px;
    border: 1px solid var(--n-border-color);

    &:last-child {
      margin-bottom: 0;
    }
  }

  .item-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  .item-index {
    font-size: 10px;
    font-weight: 600;
    padding: 2px 6px;
    border-radius: 3px;
  }

  .item-fields {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .field-row {
    display: grid;
    grid-template-columns: 70px 1fr;
    gap: 6px;
  }

  .code-input {
    :deep(.n-input__input-el) {
      font-family: 'SF Mono', 'Monaco', monospace;
      font-size: 11px;
    }
  }
}
</style>
