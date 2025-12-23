<script setup lang="ts">
/**
 * SOP 流程设计器主页面
 * @description 基于 AntV X6 v3 的流程图设计器
 * @version 2.0.0 - 使用官方 Dnd 插件实现拖拽
 */
import { ref, computed, onMounted, onUnmounted, toRef } from 'vue';
import { useRoute } from 'vue-router';
import type { Node } from '@antv/x6';
import { useGraph } from './composables/useGraph';
import { useGraphData } from './composables/useGraphData';
import { useValidation } from './composables/useValidation';
import DesignToolbar from './components/DesignToolbar.vue';
import DesignPalette from './components/DesignPalette.vue';
import DesignCanvas from './components/DesignCanvas.vue';
import DesignProperty from './components/DesignProperty.vue';
import DesignWizard from './components/DesignWizard.vue';

defineOptions({ name: 'SopDesign' });

const route = useRoute();
const processId = computed(() => (route.params.id as string) || '');

// 画布管理
const {
  graph,
  isReady,
  startDrag,
  exportPNG,
  exportSVG,
  exportJSON
} = useGraph('graph-container', 'minimap-container');

// 数据管理
const {
  loading,
  saving,
  hasUnsavedChanges,
  loadGraphData,
  saveGraphData,
  startAutoSave,
  stopAutoSave,
  watchGraphChanges
} = useGraphData(graph, toRef(() => processId.value));

// 规范检查
const { errors, validate, locateError } = useValidation(graph);

// 状态
const selectedNode = ref<Node | null>(null);
const processInfo = ref<any>(null);
const showValidationModal = ref(false);

// 角色选项（实际应从 API 获取）
const roleOptions = ref([
  { label: '品控员', value: '1' },
  { label: '车间主任', value: '2' },
  { label: '生产经理', value: '3' }
]);

/** 处理节点选中 */
const handleNodeSelected = (node: Node | null) => {
  selectedNode.value = node;
};

/** 处理保存 */
const handleSave = async () => {
  await saveGraphData();
};

/** 处理规范检查 */
const handleValidate = async () => {
  const result = await validate();
  if (result.length > 0) {
    showValidationModal.value = true;
  } else {
    window.$message?.success('规范检查通过');
  }
};

/** 处理导出 */
const handleExport = async (type: string) => {
  if (!graph.value) return;
  try {
    switch (type) {
      case 'json': {
        const data = exportJSON();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `flow-${processId.value || 'untitled'}.json`;
        link.click();
        URL.revokeObjectURL(url);
        window.$message?.success('JSON 导出成功');
        break;
      }
      case 'png':
        exportPNG(`flow-${processId.value || 'untitled'}`);
        window.$message?.success('PNG 导出成功');
        break;
      case 'svg':
        exportSVG(`flow-${processId.value || 'untitled'}`);
        window.$message?.success('SVG 导出成功');
        break;
    }
  } catch (error) {
    console.error('[Export Error]', error);
    window.$message?.error('导出失败');
  }
};

/** 处理步骤变化 */
const handleStepChange = (step: number) => {
  console.log('[DesignWizard] Step changed:', step);
};

/** 处理提交审批 */
const handleSubmit = async () => {
  const result = await validate();
  if (result.filter(e => e.type === 'error').length > 0) {
    showValidationModal.value = true;
    window.$message?.error('存在错误，请先修复');
    return;
  }
  const saved = await saveGraphData(false);
  if (saved) {
    window.$message?.success('提交审批成功');
  }
};

/** 定位错误节点 */
const handleLocateError = (error: any) => {
  locateError(error);
  showValidationModal.value = false;
};

onMounted(async () => {
  setTimeout(async () => {
    if (isReady.value && processId.value) {
      await loadGraphData();
      watchGraphChanges();
      startAutoSave();
    }
  }, 100);
});

onUnmounted(() => {
  stopAutoSave();
});
</script>

<template>
  <div class="sop-design">
    <!-- 工具栏 -->
    <div class="design-header">
      <DesignToolbar
        :graph="graph"
        :saving="saving"
        :has-unsaved-changes="hasUnsavedChanges"
        @save="handleSave"
        @validate="handleValidate"
        @export="handleExport"
      />
    </div>

    <!-- 主体区域 -->
    <div class="design-body">
      <!-- 左侧元素面板 -->
      <div class="design-left">
        <DesignPalette :on-start-drag="startDrag" />
      </div>

      <!-- 中间画布区域 -->
      <div class="design-center">
        <NSpin :show="loading" description="加载中...">
          <DesignCanvas :graph="graph" @node-selected="handleNodeSelected" />
          <!-- 小地图容器 -->
          <div id="minimap-container" class="minimap-container" />
        </NSpin>
      </div>

      <!-- 右侧属性面板 -->
      <div class="design-right">
        <DesignProperty
          :selected-node="selectedNode"
          :process-info="processInfo"
          :role-options="roleOptions"
        />
      </div>
    </div>

    <!-- 底部设计向导 -->
    <div class="design-footer">
      <DesignWizard @step-change="handleStepChange" @submit="handleSubmit" />
    </div>

    <!-- 校验结果弹窗 -->
    <NModal v-model:show="showValidationModal" preset="card" title="规范检查结果" style="width: 500px">
      <NList bordered>
        <NListItem v-for="error in errors" :key="error.id">
          <template #prefix>
            <NTag :type="error.type === 'error' ? 'error' : 'warning'" size="small">
              {{ error.type === 'error' ? '错误' : '警告' }}
            </NTag>
          </template>
          <NText>{{ error.message }}</NText>
          <template #suffix>
            <NButton v-if="error.nodeId" size="tiny" @click="handleLocateError(error)">定位</NButton>
          </template>
        </NListItem>
      </NList>
      <template v-if="errors.length === 0">
        <NEmpty description="检查通过，无问题" />
      </template>
    </NModal>
  </div>
</template>

<style scoped lang="scss">
.sop-design {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #f0f2f5;
}
.design-header {
  height: 48px;
  flex-shrink: 0;
  border-bottom: 1px solid var(--n-border-color);
}
.design-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}
.design-left {
  width: 260px;
  flex-shrink: 0;
}
.design-center {
  flex: 1;
  overflow: hidden;
  position: relative;
}
.design-right {
  width: 300px;
  flex-shrink: 0;
}
.design-footer {
  height: 64px;
  flex-shrink: 0;
}
.minimap-container {
  position: absolute;
  right: 16px;
  bottom: 16px;
  width: 200px;
  height: 150px;
  background-color: #fff;
  border: 1px solid var(--n-border-color);
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
}
</style>
