<script setup lang="ts">
/**
 * 术语章节组件
 * @description 管理流程中的专业术语定义
 */
import { ref, watch } from 'vue';
import type { TermItem } from './types';

const props = defineProps<{
  /** 术语列表 */
  data: TermItem[];
}>();

const emit = defineEmits<{
  (e: 'update', data: TermItem[]): void;
}>();

/** 本地数据 */
const localData = ref<TermItem[]>([]);

/** 监听外部数据变化 */
watch(
  () => props.data,
  val => {
    localData.value = val ? [...val] : [];
  },
  { immediate: true, deep: true }
);

/** 添加术语 */
const addTerm = () => {
  localData.value.push({
    id: Date.now().toString(),
    name: '',
    definition: ''
  });
  emitUpdate();
};

/** 删除术语 */
const removeTerm = (index: number) => {
  localData.value.splice(index, 1);
  emitUpdate();
};

/** 触发更新 */
const emitUpdate = () => {
  emit('update', [...localData.value]);
};
</script>

<template>
  <div class="terms-section">
    <!-- 空状态 -->
    <div v-if="localData.length === 0" class="empty-state">
      <div class="empty-icon">
        <SvgIcon icon="material-symbols:book-outline" :size="32" />
      </div>
      <span class="empty-text">暂无术语定义</span>
      <span class="empty-hint">点击下方按钮添加专业术语</span>
    </div>

    <!-- 术语列表 -->
    <div v-else class="term-list">
      <div v-for="(item, index) in localData" :key="item.id || index" class="term-item">
        <div class="term-header">
          <div class="term-index">
            <SvgIcon icon="material-symbols:bookmark-outline" :size="12" />
            <span>{{ index + 1 }}</span>
          </div>
          <NButton size="tiny" quaternary type="error" @click="removeTerm(index)">
            <template #icon>
              <SvgIcon icon="material-symbols:close" :size="14" />
            </template>
          </NButton>
        </div>
        <div class="term-content">
          <div class="term-field">
            <span class="field-label">术语名称</span>
            <NInput v-model:value="item.name" placeholder="请输入术语名称" size="small" @blur="emitUpdate">
              <template #prefix>
                <SvgIcon icon="material-symbols:label-outline" :size="14" class="input-icon" />
              </template>
            </NInput>
          </div>
          <div class="term-field">
            <span class="field-label">术语定义</span>
            <NInput
              v-model:value="item.definition"
              type="textarea"
              placeholder="请输入术语的定义说明"
              :rows="2"
              size="small"
              @blur="emitUpdate"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 添加按钮 -->
    <NButton size="small" dashed block class="add-btn" @click="addTerm">
      <template #icon>
        <SvgIcon icon="material-symbols:add" :size="14" />
      </template>
      添加术语
    </NButton>
  </div>
</template>

<style scoped lang="scss">
.terms-section {
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px;
    margin-bottom: 12px;
    background-color: var(--n-color-modal);
    border-radius: 8px;
    border: 1px dashed var(--n-border-color);

    .empty-icon {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      background-color: #722ed115;
      color: #722ed1;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 12px;
    }

    .empty-text {
      font-size: 14px;
      color: var(--n-text-color-2);
      margin-bottom: 4px;
    }

    .empty-hint {
      font-size: 12px;
      color: var(--n-text-color-3);
    }
  }

  .term-list {
    margin-bottom: 12px;
  }

  .term-item {
    margin-bottom: 10px;
    padding: 12px;
    background-color: var(--n-color-modal);
    border-radius: 8px;
    border: 1px solid var(--n-border-color);
    transition: border-color 0.2s;

    &:last-child {
      margin-bottom: 0;
    }

    &:hover {
      border-color: var(--n-primary-color-hover);
    }
  }

  .term-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .term-index {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 600;
    color: #722ed1;
    background-color: #722ed115;
    padding: 4px 8px;
    border-radius: 4px;
  }

  .term-content {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .term-field {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .field-label {
      font-size: 12px;
      color: var(--n-text-color-3);
      padding-left: 2px;
    }

    .input-icon {
      color: var(--n-text-color-3);
    }
  }

  .add-btn {
    margin-top: 4px;
  }
}
</style>
