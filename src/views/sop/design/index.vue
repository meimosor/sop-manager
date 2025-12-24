<script setup lang="ts">
/**
 * SOP 流程设计器主页面
 * @description 基于 AntV X6 v3 的流程图设计器
 * @version 2.0.0 - 使用官方 Dnd 插件实现拖拽
 */
import { computed, onMounted, onUnmounted, ref, toRef } from 'vue';
import { useRoute } from 'vue-router';
import { useGraph } from './composables/useGraph';
import { useGraphData } from './composables/useGraphData';
import { useValidation } from './composables/useValidation';
import DesignToolbar from './components/DesignToolbar.vue';
import DesignPalette from './components/DesignPalette.vue';
import DesignCanvas from './components/DesignCanvas.vue';
import DesignPropertyDrawer from './components/DesignPropertyDrawer.vue';
import DesignWizard from './components/DesignWizard.vue';

defineOptions({ name: 'SopDesign' });

const route = useRoute();
const processId = computed(() => (route.params.id as string) || '');

// 画布管理
const { graph, isReady, startDrag, exportPNG, exportSVG, exportJSON } = useGraph(
  'graph-container',
  'minimap-container'
);

// 数据管理
const {
  loading,
  saving,
  hasUnsavedChanges,
  processName,
  loadGraphData,
  saveGraphData,
  startAutoSave,
  stopAutoSave,
  watchGraphChanges
} = useGraphData(
  graph,
  toRef(() => processId.value)
);

// 规范检查
const { errors, validate, locateError } = useValidation(graph);

// 状态
const selectedNode = ref<any>(null);
const showValidationModal = ref(false);
const showPropertyDrawer = ref(false);

// 角色选项（实际应从 API 获取）
const roleOptions = ref([
  { label: '品控员', value: '1' },
  { label: '车间主任', value: '2' },
  { label: '生产经理', value: '3' }
]);

/** 处理节点双击 - 打开属性抽屉 */
const handleNodeDblClick = (node: any) => {
  selectedNode.value = node;
  showPropertyDrawer.value = true;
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
      default:
        break;
    }
  } catch {
    window.$message?.error('导出失败');
  }
};

/** 处理步骤变化 */
const handleStepChange = (_step: number) => {
  // 步骤变化处理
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
        :process-name="processName"
        @save="handleSave"
        @validate="handleValidate"
        @export="handleExport"
      />
    </div>

    <!-- 主体区域 -->
    <div class="design-body">
      <!-- 左侧区域：元素面板 + 设计向导 -->
      <div class="design-left">
        <div class="design-left-palette">
          <DesignPalette :on-start-drag="startDrag" />
        </div>
        <!-- 设计向导固定在左侧底部 -->
        <div class="design-left-wizard">
          <DesignWizard @step-change="handleStepChange" @submit="handleSubmit" />
        </div>
      </div>

      <!-- 画布区域 -->
      <div class="design-center">
        <div v-show="loading" class="loading-overlay">
          <NSpin description="加载中..." />
        </div>
        <DesignCanvas :graph="graph" @node-dblclick="handleNodeDblClick" />
        <!-- 小地图容器 -->
        <div id="minimap-container" class="minimap-container" />
      </div>
    </div>

    <!-- 属性编辑抽屉 -->
    <DesignPropertyDrawer
      v-model:visible="showPropertyDrawer"
      :selected-node="selectedNode"
      :role-options="roleOptions"
    />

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
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: rgb(var(--layout-bg-color));
  z-index: 1000;
}
.design-header {
  height: 48px;
  flex-shrink: 0;
  border-bottom: 1px solid #e0e0e0;
}
.design-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}
.design-left {
  width: 220px;
  flex-shrink: 0;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
}

.design-left-palette {
  flex: 1;
  overflow: hidden;
}

.design-left-wizard {
  flex-shrink: 0;
}
.design-center {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(var(--container-bg-color), 0.7);
  z-index: 100;
}

// 暗黑模式边框颜色
:global(.dark) {
  .design-header {
    border-bottom-color: #3a3a3a;
  }
  .design-left {
    border-right-color: #3a3a3a;
  }
}

.minimap-container {
  position: absolute;
  right: 16px;
  bottom: 16px;
  width: 200px;
  height: 150px;
  background-color: rgb(var(--container-bg-color));
  border: 1px solid var(--n-border-color);
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
  overflow: hidden;
}

// 暗黑模式下小地图阴影调整
:global(.dark) .minimap-container {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}
</style>
