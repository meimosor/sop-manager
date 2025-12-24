<script setup lang="ts">
/**
 * KPI指标章节组件
 * @description 管理流程关键测评指标
 */
import { ref, watch } from 'vue';
import type { KpiIndicator } from './types';

const props = defineProps<{
  /** KPI指标列表 */
  data: KpiIndicator[];
}>();

const emit = defineEmits<{
  (e: 'update', data: KpiIndicator[]): void;
}>();

/** 本地数据 */
const localData = ref<KpiIndicator[]>([]);

/** 当前展开的KPI */
const expandedKpis = ref<string[]>([]);

/** 监听外部数据变化 */
watch(
  () => props.data,
  val => {
    localData.value = val ? [...val] : [];
  },
  { immediate: true, deep: true }
);

/** 添加KPI */
const addKpi = () => {
  const newId = Date.now().toString();
  localData.value.push({
    id: newId,
    name: '',
    purpose: '',
    definition: '',
    formula: '',
    unit: '',
    targetValue: ''
  });
  expandedKpis.value.push(newId);
  emitUpdate();
};

/** 删除KPI */
const removeKpi = (index: number) => {
  const id = localData.value[index].id;
  localData.value.splice(index, 1);
  expandedKpis.value = expandedKpis.value.filter(k => k !== id);
  emitUpdate();
};

/** 触发更新 */
const emitUpdate = () => {
  emit('update', [...localData.value]);
};
</script>

<template>
  <div class="kpi-section">
    <!-- 空状态 -->
    <div v-if="localData.length === 0" class="empty-state">
      <div class="empty-icon">
        <SvgIcon icon="material-symbols:analytics-outline" :size="32" />
      </div>
      <span class="empty-text">暂无KPI指标</span>
      <span class="empty-hint">点击下方按钮添加关键测评指标</span>
    </div>

    <!-- KPI列表 -->
    <NCollapse v-else v-model:expanded-names="expandedKpis" :accordion="false">
      <NCollapseItem v-for="(item, index) in localData" :key="item.id || index" :name="item.id || index.toString()">
        <template #header>
          <div class="kpi-header">
            <div class="kpi-index">
              <SvgIcon icon="material-symbols:speed" :size="12" />
              <span>{{ index + 1 }}</span>
            </div>
            <span class="kpi-name">{{ item.name || '未命名指标' }}</span>
          </div>
        </template>
        <template #header-extra>
          <NButton size="tiny" quaternary type="error" @click.stop="removeKpi(index)">
            <template #icon>
              <SvgIcon icon="material-symbols:delete-outline" :size="14" />
            </template>
          </NButton>
        </template>

        <div class="kpi-form">
          <div class="form-item">
            <div class="form-label">
              <SvgIcon icon="material-symbols:label-outline" :size="12" />
              <span>指标名称</span>
            </div>
            <NInput v-model:value="item.name" placeholder="请输入指标名称" size="small" @blur="emitUpdate" />
          </div>

          <div class="form-item">
            <div class="form-label">
              <SvgIcon icon="material-symbols:flag-outline" :size="12" />
              <span>设置目的</span>
            </div>
            <NInput
              v-model:value="item.purpose"
              type="textarea"
              placeholder="请输入设置该指标的目的"
              :rows="2"
              size="small"
              @blur="emitUpdate"
            />
          </div>

          <div class="form-item">
            <div class="form-label">
              <SvgIcon icon="material-symbols:description-outline" :size="12" />
              <span>定义</span>
            </div>
            <NInput
              v-model:value="item.definition"
              type="textarea"
              placeholder="请输入指标的定义说明"
              :rows="2"
              size="small"
              @blur="emitUpdate"
            />
          </div>

          <div class="form-item">
            <div class="form-label">
              <SvgIcon icon="material-symbols:calculate-outline" :size="12" />
              <span>计算公式</span>
            </div>
            <NInput
              v-model:value="item.formula"
              placeholder="请输入计算公式，如：(合格数/总数)*100%"
              size="small"
              @blur="emitUpdate"
            />
          </div>

          <div class="form-row">
            <div class="form-item half">
              <div class="form-label">
                <SvgIcon icon="material-symbols:straighten" :size="12" />
                <span>单位名称</span>
              </div>
              <NInput v-model:value="item.unit" placeholder="如：%、天、件" size="small" @blur="emitUpdate" />
            </div>
            <div class="form-item half">
              <div class="form-label">
                <SvgIcon icon="material-symbols:target" :size="12" />
                <span>目标值</span>
              </div>
              <NInput v-model:value="item.targetValue" placeholder="如：≥95%" size="small" @blur="emitUpdate" />
            </div>
          </div>
        </div>
      </NCollapseItem>
    </NCollapse>

    <!-- 添加按钮 -->
    <NButton size="small" dashed block class="add-btn" @click="addKpi">
      <template #icon>
        <SvgIcon icon="material-symbols:add" :size="14" />
      </template>
      添加KPI指标
    </NButton>
  </div>
</template>

<style scoped lang="scss">
.kpi-section {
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
      background-color: #f5222d15;
      color: #f5222d;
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

  :deep(.n-collapse) {
    margin-bottom: 12px;

    .n-collapse-item {
      margin-bottom: 8px;
      border: 1px solid var(--n-border-color);
      border-radius: 8px;
      overflow: hidden;

      &:last-child {
        margin-bottom: 0;
      }

      &:hover {
        border-color: var(--n-primary-color-hover);
      }
    }

    .n-collapse-item__header {
      padding: 10px 12px;
      background-color: var(--n-color-modal);
    }

    .n-collapse-item__content-inner {
      padding: 12px;
    }
  }

  .kpi-header {
    display: flex;
    align-items: center;
    gap: 10px;

    .kpi-index {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      font-weight: 600;
      color: #f5222d;
      background-color: #f5222d15;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .kpi-name {
      font-size: 13px;
      font-weight: 500;
      color: var(--n-text-color-1);
    }
  }

  .kpi-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .form-item {
    display: flex;
    flex-direction: column;
    gap: 4px;

    &.half {
      flex: 1;
    }

    .form-label {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: var(--n-text-color-3);
      padding-left: 2px;

      :deep(svg) {
        opacity: 0.7;
      }
    }
  }

  .form-row {
    display: flex;
    gap: 12px;
  }

  .add-btn {
    margin-top: 4px;
  }
}
</style>
