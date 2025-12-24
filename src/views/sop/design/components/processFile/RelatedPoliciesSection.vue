<script setup lang="ts">
/**
 * 相关制度章节组件
 * @description 管理流程关联的制度文件
 */
import { ref, watch } from 'vue';
import type { RelatedPolicy } from './types';

const props = defineProps<{
  /** 相关制度列表 */
  data: RelatedPolicy[];
}>();

const emit = defineEmits<{
  (e: 'update', data: RelatedPolicy[]): void;
}>();

/** 本地数据 */
const localData = ref<RelatedPolicy[]>([]);

/** 监听外部数据变化 */
watch(
  () => props.data,
  val => {
    localData.value = val ? [...val] : [];
  },
  { immediate: true, deep: true }
);

/** 添加制度 */
const addPolicy = () => {
  localData.value.push({
    id: Date.now().toString(),
    policyCode: '',
    policyName: '',
    fileUrl: ''
  });
  emitUpdate();
};

/** 删除制度 */
const removePolicy = (index: number) => {
  localData.value.splice(index, 1);
  emitUpdate();
};

/** 选择文件 */
const selectFile = (index: number) => {
  window.$message?.info('文件选择功能待实现');
};

/** 触发更新 */
const emitUpdate = () => {
  emit('update', [...localData.value]);
};
</script>

<template>
  <div class="related-policies-section">
    <!-- 空状态 -->
    <div v-if="localData.length === 0" class="empty-state">
      <div class="empty-icon">
        <SvgIcon icon="material-symbols:policy-outline" :size="32" />
      </div>
      <span class="empty-text">暂无相关制度</span>
      <span class="empty-hint">点击下方按钮添加关联制度文件</span>
    </div>

    <!-- 制度列表 -->
    <div v-else class="policy-list">
      <div v-for="(item, index) in localData" :key="item.id || index" class="policy-item">
        <div class="policy-header">
          <div class="policy-index">
            <SvgIcon icon="material-symbols:gavel" :size="12" />
            <span>{{ index + 1 }}</span>
          </div>
          <NButton size="tiny" quaternary type="error" @click="removePolicy(index)">
            <template #icon>
              <SvgIcon icon="material-symbols:close" :size="14" />
            </template>
          </NButton>
        </div>
        <div class="policy-content">
          <div class="policy-row">
            <div class="policy-field code-field">
              <span class="field-label">制度编号</span>
              <NInput v-model:value="item.policyCode" placeholder="编号" size="small" @blur="emitUpdate" />
            </div>
            <div class="policy-field name-field">
              <span class="field-label">制度名称</span>
              <NInput v-model:value="item.policyName" placeholder="名称" size="small" @blur="emitUpdate" />
            </div>
            <NButton size="small" quaternary @click="selectFile(index)">
              <template #icon>
                <SvgIcon icon="material-symbols:attach-file" :size="14" />
              </template>
            </NButton>
          </div>
          <div v-if="item.fileUrl" class="file-link">
            <SvgIcon icon="material-symbols:link" :size="14" class="link-icon" />
            <NText depth="3" class="file-url">{{ item.fileUrl }}</NText>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加按钮 -->
    <NButton size="small" dashed block class="add-btn" @click="addPolicy">
      <template #icon>
        <SvgIcon icon="material-symbols:add" :size="14" />
      </template>
      添加相关制度
    </NButton>
  </div>
</template>

<style scoped lang="scss">
.related-policies-section {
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
      background-color: #2f54eb15;
      color: #2f54eb;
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

  .policy-list {
    margin-bottom: 12px;
  }

  .policy-item {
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

  .policy-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .policy-index {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 600;
    color: #2f54eb;
    background-color: #2f54eb15;
    padding: 4px 8px;
    border-radius: 4px;
  }

  .policy-content {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .policy-row {
    display: flex;
    gap: 8px;
    align-items: flex-end;
  }

  .policy-field {
    display: flex;
    flex-direction: column;
    gap: 4px;

    &.code-field {
      width: 100px;
      flex-shrink: 0;
    }

    &.name-field {
      flex: 1;
    }

    .field-label {
      font-size: 11px;
      color: var(--n-text-color-3);
      padding-left: 2px;
    }
  }

  .file-link {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    background-color: var(--n-color);
    border-radius: 4px;

    .link-icon {
      color: var(--n-primary-color);
      flex-shrink: 0;
    }

    .file-url {
      font-size: 12px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .add-btn {
    margin-top: 4px;
  }
}
</style>
