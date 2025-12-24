<script setup lang="ts">
/**
 * 流程相关文件章节组件
 * @description 管理流程关联的模板、指导、记录等文件
 */
import { ref, watch } from 'vue';
import { type RelatedFile, fileTypeOptions } from './types';

const props = defineProps<{
  /** 相关文件列表 */
  data: RelatedFile[];
}>();

const emit = defineEmits<{
  (e: 'update', data: RelatedFile[]): void;
}>();

/** 本地数据 */
const localData = ref<RelatedFile[]>([]);

/** 监听外部数据变化 */
watch(
  () => props.data,
  val => {
    localData.value = val ? [...val] : [];
  },
  { immediate: true, deep: true }
);

/** 文件类型配置 */
const fileTypeConfig: Record<string, { color: string; icon: string }> = {
  template: { color: '#1890ff', icon: 'material-symbols:draft-outline' },
  guide: { color: '#52c41a', icon: 'material-symbols:menu-book-outline' },
  record: { color: '#fa8c16', icon: 'material-symbols:history-edu' },
  spec: { color: '#722ed1', icon: 'material-symbols:rule' }
};

/** 添加文件 */
const addFile = () => {
  localData.value.push({
    id: Date.now().toString(),
    fileCode: '',
    fileName: '',
    fileType: 'template',
    fileUrl: ''
  });
  emitUpdate();
};

/** 删除文件 */
const removeFile = (index: number) => {
  localData.value.splice(index, 1);
  emitUpdate();
};

/** 上传文件 */
const uploadFile = (index: number) => {
  window.$message?.info('文件上传功能待实现');
};

/** 触发更新 */
const emitUpdate = () => {
  emit('update', [...localData.value]);
};

/** 获取文件类型名称 */
const getFileTypeName = (type: string) => {
  const opt = fileTypeOptions.find(o => o.value === type);
  return opt?.label || type;
};
</script>

<template>
  <div class="related-files-section">
    <!-- 空状态 -->
    <div v-if="localData.length === 0" class="empty-state">
      <div class="empty-icon">
        <SvgIcon icon="material-symbols:folder-open-outline" :size="32" />
      </div>
      <span class="empty-text">暂无相关文件</span>
      <span class="empty-hint">点击下方按钮添加模板、指导、记录等文件</span>
    </div>

    <!-- 文件列表 -->
    <div v-else class="file-list">
      <div v-for="(item, index) in localData" :key="item.id || index" class="file-item">
        <div class="file-header">
          <div
            class="file-index"
            :style="{
              backgroundColor: (fileTypeConfig[item.fileType]?.color || '#a0d911') + '15',
              color: fileTypeConfig[item.fileType]?.color || '#a0d911'
            }"
          >
            <SvgIcon :icon="fileTypeConfig[item.fileType]?.icon || 'material-symbols:description-outline'" :size="12" />
            <span>{{ index + 1 }}</span>
          </div>
          <NButton size="tiny" quaternary type="error" @click="removeFile(index)">
            <template #icon>
              <SvgIcon icon="material-symbols:close" :size="14" />
            </template>
          </NButton>
        </div>
        <div class="file-content">
          <div class="file-row">
            <div class="file-field code-field">
              <span class="field-label">文件编号</span>
              <NInput v-model:value="item.fileCode" placeholder="编号" size="small" @blur="emitUpdate" />
            </div>
            <div class="file-field name-field">
              <span class="field-label">文件名称</span>
              <NInput v-model:value="item.fileName" placeholder="名称" size="small" @blur="emitUpdate" />
            </div>
          </div>
          <div class="file-row">
            <div class="file-field type-field">
              <span class="field-label">文件类型</span>
              <NSelect
                v-model:value="item.fileType"
                :options="fileTypeOptions"
                size="small"
                @update:value="emitUpdate"
              />
            </div>
            <NButton size="small" secondary @click="uploadFile(index)">
              <template #icon>
                <SvgIcon icon="material-symbols:upload-file-outline" :size="14" />
              </template>
              上传
            </NButton>
          </div>
          <div v-if="item.fileUrl" class="file-link">
            <NTag
              size="small"
              round
              :color="{
                color: (fileTypeConfig[item.fileType]?.color || '#a0d911') + '15',
                textColor: fileTypeConfig[item.fileType]?.color || '#a0d911'
              }"
            >
              {{ getFileTypeName(item.fileType) }}
            </NTag>
            <NText depth="3" class="file-url">{{ item.fileUrl }}</NText>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加按钮 -->
    <NButton size="small" dashed block class="add-btn" @click="addFile">
      <template #icon>
        <SvgIcon icon="material-symbols:add" :size="14" />
      </template>
      添加相关文件
    </NButton>
  </div>
</template>

<style scoped lang="scss">
.related-files-section {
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
      background-color: #a0d91115;
      color: #a0d911;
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

  .file-list {
    margin-bottom: 12px;
  }

  .file-item {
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

  .file-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .file-index {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 4px;
  }

  .file-content {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .file-row {
    display: flex;
    gap: 8px;
    align-items: flex-end;
  }

  .file-field {
    display: flex;
    flex-direction: column;
    gap: 4px;

    &.code-field {
      width: 90px;
      flex-shrink: 0;
    }

    &.name-field {
      flex: 1;
    }

    &.type-field {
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
    gap: 8px;
    padding: 8px 10px;
    background-color: var(--n-color);
    border-radius: 4px;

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
