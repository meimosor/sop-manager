<script setup lang="ts">
/**
 * 操作规范列表组件
 * @description 管理活动关联的操作规范文档
 */
import { ref, watch } from 'vue';
import type { Specification } from '../types';

const props = defineProps<{
  /** 数据列表 */
  data: Specification[];
}>();

const emit = defineEmits<{
  (e: 'update', data: Specification[]): void;
}>();

/** 本地数据 */
const localData = ref<Specification[]>([]);

/** 监听数据变化 */
watch(
  () => props.data,
  val => {
    localData.value = val ? [...val] : [];
  },
  { immediate: true, deep: true }
);

/** 添加规范 */
const addSpec = () => {
  localData.value.push({
    id: Date.now().toString(),
    code: '',
    name: '',
    source: ''
  });
  emit('update', localData.value);
};

/** 删除规范 */
const removeSpec = (index: number) => {
  localData.value.splice(index, 1);
  emit('update', localData.value);
};

/** 更新数据 */
const updateData = () => {
  emit('update', localData.value);
};

/** 选择文件 */
const selectFile = (index: number) => {
  // TODO: 实现文件选择功能
  window.$message?.info('文件选择功能待实现');
};
</script>

<template>
  <div class="specification-list">
    <div v-if="localData.length === 0" class="empty-tip">暂无操作规范，点击下方按钮添加</div>

    <div v-for="(item, index) in localData" :key="item.id || index" class="spec-item">
      <div class="spec-row">
        <NInput v-model:value="item.code" placeholder="编号" size="small" class="col-code" @blur="updateData" />
        <NInput v-model:value="item.name" placeholder="文件名称" size="small" class="col-name" @blur="updateData" />
        <NButton size="small" quaternary @click="selectFile(index)">
          <template #icon>
            <SvgIcon icon="material-symbols:upload-file-outline" />
          </template>
        </NButton>
        <NButton size="small" quaternary type="error" @click="removeSpec(index)">
          <template #icon>
            <SvgIcon icon="material-symbols:delete-outline" />
          </template>
        </NButton>
      </div>
      <NInput v-model:value="item.source" placeholder="来源说明" size="small" class="col-source" @blur="updateData" />
    </div>

    <NButton size="small" dashed block class="add-btn" @click="addSpec">
      <template #icon>
        <SvgIcon icon="material-symbols:add" />
      </template>
      添加操作规范
    </NButton>
  </div>
</template>

<style scoped lang="scss">
.specification-list {
  .empty-tip {
    padding: 12px;
    text-align: center;
    color: #8c8c8c;
    font-size: 12px;
    background-color: #fafafa;
    border-radius: 4px;
    margin-bottom: 8px;
  }

  .spec-item {
    margin-bottom: 8px;
    padding: 8px;
    background-color: #fafafa;
    border-radius: 4px;

    .spec-row {
      display: flex;
      gap: 4px;
      align-items: center;
      margin-bottom: 4px;

      .col-code {
        width: 80px;
        flex-shrink: 0;
      }

      .col-name {
        flex: 1;
      }
    }

    .col-source {
      width: 100%;
    }
  }

  .add-btn {
    margin-top: 8px;
  }
}

:global(.dark) .specification-list {
  .empty-tip,
  .spec-item {
    background-color: #262626;
  }
}
</style>
