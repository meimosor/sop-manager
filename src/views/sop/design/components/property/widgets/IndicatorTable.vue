<script setup lang="ts">
/**
 * 指标表格组件
 * @description 管理活动的KPI指标
 */
import { ref, watch } from 'vue';
import type { Indicator } from '../types';

const props = defineProps<{
  /** 数据列表 */
  data: Indicator[];
}>();

const emit = defineEmits<{
  (e: 'update', data: Indicator[]): void;
}>();

/** 本地数据 */
const localData = ref<Indicator[]>([]);

/** 监听数据变化 */
watch(
  () => props.data,
  val => {
    localData.value = val ? [...val] : [];
  },
  { immediate: true, deep: true }
);

/** 添加指标 */
const addIndicator = () => {
  localData.value.push({
    id: Date.now().toString(),
    name: '',
    targetValue: ''
  });
  emit('update', localData.value);
};

/** 删除指标 */
const removeIndicator = (index: number) => {
  localData.value.splice(index, 1);
  emit('update', localData.value);
};

/** 更新数据 */
const updateData = () => {
  emit('update', localData.value);
};
</script>

<template>
  <div class="indicator-table">
    <div v-if="localData.length === 0" class="empty-tip">暂无指标，点击下方按钮添加</div>

    <div v-for="(item, index) in localData" :key="item.id || index" class="indicator-row">
      <NInput v-model:value="item.name" placeholder="活动KPI" size="small" class="col-name" @blur="updateData" />
      <NInput
        v-model:value="item.targetValue"
        placeholder="目标值"
        size="small"
        class="col-target"
        @blur="updateData"
      />
      <NButton size="small" quaternary type="error" @click="removeIndicator(index)">
        <template #icon>
          <SvgIcon icon="material-symbols:delete-outline" />
        </template>
      </NButton>
    </div>

    <NButton size="small" dashed block class="add-btn" @click="addIndicator">
      <template #icon>
        <SvgIcon icon="material-symbols:add" />
      </template>
      添加指标
    </NButton>
  </div>
</template>

<style scoped lang="scss">
.indicator-table {
  .empty-tip {
    padding: 12px;
    text-align: center;
    color: #8c8c8c;
    font-size: 12px;
    background-color: #fafafa;
    border-radius: 4px;
    margin-bottom: 8px;
  }

  .indicator-row {
    display: flex;
    gap: 4px;
    margin-bottom: 4px;
    align-items: center;

    .col-name {
      flex: 1;
    }

    .col-target {
      width: 100px;
      flex-shrink: 0;
    }
  }

  .add-btn {
    margin-top: 8px;
  }
}

:global(.dark) .indicator-table {
  .empty-tip {
    background-color: #262626;
  }
}
</style>
