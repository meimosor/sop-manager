<script setup lang="ts">
/**
 * 规范检查结果组件
 * @description 展示流程设计的规范检查结果
 */
import { computed } from 'vue';
import { type ValidationItem, type ValidationResult } from './types';

const props = defineProps<{
  /** 验证结果 */
  result: ValidationResult;
  /** 是否加载中 */
  loading?: boolean;
}>();

const emit = defineEmits<{
  /** 点击验证项，跳转到对应步骤 */
  (e: 'gotoStep', stepKey: string, field?: string): void;
  /** 重新检查 */
  (e: 'recheck'): void;
}>();

/** 错误项 */
const errorItems = computed(() => props.result.items.filter(item => item.level === 'error'));

/** 警告项 */
const warningItems = computed(() => props.result.items.filter(item => item.level === 'warning'));

/** 处理点击验证项 */
const handleItemClick = (item: ValidationItem) => {
  emit('gotoStep', item.stepKey, item.field);
};

/** 获取步骤名称 */
const getStepName = (stepKey: string) => {
  const names: Record<string, string> = {
    graph: '流程图',
    file: '流程文件',
    property: '流程属性'
  };
  return names[stepKey] || stepKey;
};
</script>

<template>
  <div class="validation-check-section">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      <NSpin size="medium" />
      <span>正在检查流程规范性...</span>
    </div>

    <!-- 检查结果 -->
    <template v-else>
      <!-- 通过状态 -->
      <div v-if="result.passed" class="result-passed">
        <div class="passed-icon">
          <SvgIcon icon="material-symbols:check-circle" :size="48" />
        </div>
        <div class="passed-text">
          <h3>规范检查通过</h3>
          <p>流程设计符合规范要求，可以提交审批</p>
        </div>
      </div>

      <!-- 未通过状态 -->
      <div v-else class="result-failed">
        <!-- 统计信息 -->
        <div class="result-summary">
          <div v-if="result.errorCount > 0" class="summary-item error">
            <SvgIcon icon="material-symbols:error-outline" :size="16" />
            <span>{{ result.errorCount }} 个错误</span>
          </div>
          <div v-if="result.warningCount > 0" class="summary-item warning">
            <SvgIcon icon="material-symbols:warning-outline" :size="16" />
            <span>{{ result.warningCount }} 个警告</span>
          </div>
        </div>

        <!-- 错误列表 -->
        <div v-if="errorItems.length > 0" class="validation-group">
          <div class="group-header error">
            <SvgIcon icon="material-symbols:error-outline" :size="14" />
            <span>错误（必须修复）</span>
          </div>
          <div class="group-items">
            <div v-for="item in errorItems" :key="item.id" class="validation-item error" @click="handleItemClick(item)">
              <div class="item-content">
                <span class="item-message">{{ item.message }}</span>
                <NTag size="tiny" :bordered="false">{{ getStepName(item.stepKey) }}</NTag>
              </div>
              <SvgIcon icon="material-symbols:chevron-right" :size="16" class="item-arrow" />
            </div>
          </div>
        </div>

        <!-- 警告列表 -->
        <div v-if="warningItems.length > 0" class="validation-group">
          <div class="group-header warning">
            <SvgIcon icon="material-symbols:warning-outline" :size="14" />
            <span>警告（建议修复）</span>
          </div>
          <div class="group-items">
            <div
              v-for="item in warningItems"
              :key="item.id"
              class="validation-item warning"
              @click="handleItemClick(item)"
            >
              <div class="item-content">
                <span class="item-message">{{ item.message }}</span>
                <NTag size="tiny" :bordered="false">{{ getStepName(item.stepKey) }}</NTag>
              </div>
              <SvgIcon icon="material-symbols:chevron-right" :size="16" class="item-arrow" />
            </div>
          </div>
        </div>
      </div>

      <!-- 重新检查按钮 -->
      <div class="recheck-action">
        <NButton size="small" @click="emit('recheck')">
          <template #icon>
            <SvgIcon icon="material-symbols:refresh" />
          </template>
          重新检查
        </NButton>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.validation-check-section {
  padding: 12px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  gap: 12px;
  color: var(--n-text-color-3);
  font-size: 13px;
}

.result-passed {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 20px;
  text-align: center;

  .passed-icon {
    color: #52c41a;
    margin-bottom: 12px;
  }

  .passed-text {
    h3 {
      margin: 0 0 6px;
      font-size: 16px;
      font-weight: 600;
      color: #52c41a;
    }

    p {
      margin: 0;
      font-size: 13px;
      color: var(--n-text-color-3);
    }
  }
}

.result-failed {
  .result-summary {
    display: flex;
    gap: 16px;
    padding: 12px;
    margin-bottom: 12px;
    background-color: var(--n-color-modal);
    border-radius: 6px;

    .summary-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 500;

      &.error {
        color: #f5222d;
      }

      &.warning {
        color: #faad14;
      }
    }
  }
}

.validation-group {
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }

  .group-header {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 0;
    font-size: 12px;
    font-weight: 500;

    &.error {
      color: #f5222d;
    }

    &.warning {
      color: #faad14;
    }
  }

  .group-items {
    border: 1px solid var(--n-border-color);
    border-radius: 6px;
    overflow: hidden;
  }
}

.validation-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  cursor: pointer;
  transition: background-color 0.15s;
  border-bottom: 1px solid var(--n-border-color);

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background-color: var(--n-color-modal);
  }

  &.error {
    border-left: 3px solid #f5222d;
  }

  &.warning {
    border-left: 3px solid #faad14;
  }

  .item-content {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;

    .item-message {
      font-size: 13px;
      color: var(--n-text-color-1);
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .item-arrow {
    color: var(--n-text-color-3);
    flex-shrink: 0;
  }
}

.recheck-action {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--n-border-color);
  text-align: center;
}
</style>
