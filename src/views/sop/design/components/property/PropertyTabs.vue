<script setup lang="ts">
/**
 * 属性面板标签页组件
 * @description 根据元素类型动态显示不同的标签页
 */
import { computed, ref } from 'vue';
import { isActivityElement } from './types';
import BasicEditor from './editors/BasicEditor.vue';
import StyleEditor from './editors/StyleEditor.vue';
import ActivityDetailEditor from './editors/ActivityDetailEditor.vue';

const props = defineProps<{
  /** 选中的节点 */
  node: any;
}>();

const emit = defineEmits<{
  /** 属性变更事件 */
  (e: 'update', data: { key: string; value: any }): void;
}>();

/** 当前激活的标签页 */
const activeTab = ref('basic');

/** 节点类型 */
const nodeShape = computed(() => props.node?.shape || '');

/** 是否显示明细标签页（仅活动类元素显示） */
const showDetailTab = computed(() => isActivityElement(nodeShape.value));

/** 标签页配置 */
const tabs = computed(() => {
  const baseTabs = [
    { key: 'basic', label: '基本信息' },
    { key: 'style', label: '样式设置' }
  ];
  if (showDetailTab.value) {
    baseTabs.push({ key: 'detail', label: '元素明细' });
  }
  return baseTabs;
});

/** 处理属性更新 */
const handleUpdate = (data: { key: string; value: any }) => {
  emit('update', data);
};
</script>

<template>
  <div class="property-tabs">
    <NTabs v-model:value="activeTab" type="line" size="small" animated>
      <NTabPane v-for="tab in tabs" :key="tab.key" :name="tab.key" :tab="tab.label">
        <!-- 基本信息 -->
        <template v-if="tab.key === 'basic'">
          <BasicEditor :node="node" @update="handleUpdate" />
        </template>

        <!-- 样式设置 -->
        <template v-else-if="tab.key === 'style'">
          <StyleEditor :node="node" @update="handleUpdate" />
        </template>

        <!-- 元素明细（活动类专属） -->
        <template v-else-if="tab.key === 'detail'">
          <ActivityDetailEditor :node="node" @update="handleUpdate" />
        </template>
      </NTabPane>
    </NTabs>
  </div>
</template>

<style scoped lang="scss">
.property-tabs {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  :deep(.n-tabs) {
    height: 100%;
    display: flex;
    flex-direction: column;

    .n-tabs-nav {
      padding: 0 16px;
      background-color: var(--n-color);

      .n-tabs-tab {
        padding: 10px 16px;
        font-size: 13px;
      }
    }

    .n-tabs-pane-wrapper {
      flex: 1;
      overflow: hidden;

      .n-tab-pane {
        height: 100%;
        padding: 0;
      }
    }
  }
}
</style>
