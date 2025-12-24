<script setup lang="ts">
/**
 * 属性编辑抽屉
 * @description 双击节点时打开，采用插件式架构动态加载属性编辑器
 */
import { computed } from 'vue';
import type { Node } from '@antv/x6';
import PropertyHeader from './property/PropertyHeader.vue';
import PropertyTabs from './property/PropertyTabs.vue';
import { themeColors } from './common/theme';

const props = defineProps<{
  visible: boolean;
  selectedNode: Node | null;
  roleOptions?: { label: string; value: string }[];
}>();

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void;
  (e: 'nodeUpdate', data: { nodeId: string; key: string; value: any }): void;
}>();

const drawerVisible = computed({
  get: () => props.visible,
  set: val => emit('update:visible', val)
});

const nodeShape = computed(() => props.selectedNode?.shape || '');

const nodeLabel = computed(() => {
  if (!props.selectedNode) return '';
  return props.selectedNode.getAttrByPath('label/text') || props.selectedNode.getData()?.label || '';
});

const handlePropertyUpdate = (data: { key: string; value: any }) => {
  if (props.selectedNode) {
    emit('nodeUpdate', { nodeId: props.selectedNode.id, key: data.key, value: data.value });
  }
};

const handleClose = () => {
  drawerVisible.value = false;
};
</script>

<template>
  <NDrawer
    v-model:show="drawerVisible"
    :width="400"
    placement="right"
    :mask-closable="true"
    :close-on-esc="true"
    class="property-drawer"
    :content-style="{ padding: '8px' }"
  >
    <NDrawerContent
      closable
      :native-scrollbar="false"
      :body-content-style="{ padding: '8px' }"
      :header-style="{ padding: '8px 12px' }"
      :footer-style="{ padding: '8px 12px' }"
    >
      <template #header>
        <div class="drawer-header">
          <SvgIcon icon="material-symbols:tune" :size="18" :style="{ color: themeColors.primary }" />
          <span>元素配置</span>
        </div>
      </template>

      <div v-if="selectedNode" class="drawer-body">
        <PropertyHeader :shape="nodeShape" :label="nodeLabel" />
        <PropertyTabs :node="selectedNode" @update="handlePropertyUpdate" />
      </div>

      <div v-else class="empty-state">
        <SvgIcon icon="material-symbols:select-outline" :size="48" :style="{ color: themeColors.primary + '60' }" />
        <span>请选择一个元素</span>
      </div>

      <template #footer>
        <div class="drawer-footer">
          <NButton size="small" @click="handleClose">关闭</NButton>
        </div>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped lang="scss">
.property-drawer {
  // 强制覆盖 Naive UI 默认样式
  :deep(.n-drawer-header__main) {
    padding: 8px 12px !important;
  }

  :deep(.n-drawer-body-content-wrapper) {
    padding: 8px !important;
  }

  :deep(.n-drawer-footer) {
    padding: 8px 12px !important;
    border-top: 1px solid var(--n-border-color);
  }

  :deep(.n-scrollbar-content) {
    padding: 0 !important;
  }

  :deep(.n-scrollbar-container) {
    padding: 0 !important;
  }
}

.drawer-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--n-text-color-1);
}

.drawer-body {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: var(--n-color);
  border-radius: 6px;
  border: 1px solid var(--n-border-color);
  overflow: hidden;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  gap: 12px;
  background-color: var(--n-color);
  border-radius: 6px;
  border: 1px dashed var(--n-border-color);

  span {
    font-size: 13px;
    color: var(--n-text-color-3);
  }
}
</style>
