<script setup lang="ts">
/**
 * SOP 流程设计器主页面
 * @description 基于 AntV X6 v3 的流程图设计器，集成设计向导、流程文件、流程属性
 * @version 3.0.0 - 完整集成设计向导和流程文件/属性模块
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
import DesignWizard from './components/designWizard/index.vue';
import ProcessFile from './components/processFile/index.vue';
import ProcessProperty from './components/processProperty/index.vue';
import type { ProcessFileData } from './components/processFile/types';
import type { ProcessPropertyData } from './components/processProperty/types';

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
const validationPassed = ref(false);

// 当前向导步骤（用于切换中央区域内容）
const currentWizardStep = ref('graph');

// 流程文件数据
const processFileData = ref<ProcessFileData>({
  purpose: '',
  scope: '',
  driveRule: { type: 'event' },
  terms: [],
  roleResponsibilities: [],
  activityDescriptions: [],
  relatedPolicies: [],
  relatedFiles: [],
  kpiIndicators: []
});

// 流程属性数据
const processPropertyData = ref<ProcessPropertyData>({
  processCode: '',
  processName: '',
  scope: '',
  version: 1,
  status: 'draft',
  validPeriod: 12,
  ownerId: '',
  ownerName: '',
  ownerDeptId: '',
  ownerDeptName: '',
  viewPermissions: []
});

// 计算属性：是否有流程图数据
const hasGraphData = computed(() => {
  if (!graph.value) return false;
  const nodes = graph.value.getNodes();
  return nodes.length > 0;
});

// 计算属性：活动节点数量
const activityCount = computed(() => {
  if (!graph.value) return 0;
  const nodes = graph.value.getNodes();
  return nodes.filter(n => n.shape?.includes('activity')).length;
});

// 角色选项（实际应从 API 获取）
const roleOptions = ref([
  { label: '品控员', value: '1' },
  { label: '车间主任', value: '2' },
  { label: '生产经理', value: '3' }
]);

// 用户选项（实际应从 API 获取）
const userOptions = ref([
  { label: '张三', value: '1' },
  { label: '李四', value: '2' }
]);

// 部门选项（实际应从 API 获取）
const deptOptions = ref([
  { label: '生产部', value: '1' },
  { label: '质量部', value: '2' }
]);

// 岗位选项
const postOptions = ref([
  { label: '生产主管', value: '1' },
  { label: '质检员', value: '2' }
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
  const errorCount = result.filter(e => e.type === 'error').length;
  validationPassed.value = errorCount === 0;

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
const handleStepChange = (step: number, stepKey: string) => {
  currentWizardStep.value = stepKey;
};

/** 处理跳转修复 */
const handleGotoFix = (stepKey: string, _field?: string) => {
  currentWizardStep.value = stepKey;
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

/** 处理流程文件变更 */
const handleFileChange = (data: ProcessFileData) => {
  processFileData.value = data;
};

/** 处理流程文件保存 */
const handleFileSave = async (data: ProcessFileData) => {
  processFileData.value = data;
  // TODO: 调用后端接口保存
  window.$message?.success('流程文件保存成功');
};

/** 处理流程属性变更 */
const handlePropertyChange = (data: ProcessPropertyData) => {
  processPropertyData.value = data;
};

/** 处理流程属性保存 */
const handlePropertySave = async (data: ProcessPropertyData) => {
  processPropertyData.value = data;
  // TODO: 调用后端接口保存
  window.$message?.success('流程属性保存成功');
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
          <DesignWizard
            :process-id="processId"
            :has-graph-data="hasGraphData"
            :activity-count="activityCount"
            :file-purpose="processFileData.purpose"
            :file-scope="processFileData.scope"
            :property-name="processPropertyData.processName"
            :property-owner-id="processPropertyData.ownerId"
            :property-owner-dept-id="processPropertyData.ownerDeptId"
            :validation-passed="validationPassed"
            @step-change="handleStepChange"
            @goto-fix="handleGotoFix"
            @submit="handleSubmit"
            @validate="handleValidate"
          />
        </div>
      </div>

      <!-- 中央区域：根据步骤切换内容 -->
      <div class="design-center">
        <!-- 流程图画布 -->
        <div v-show="currentWizardStep === 'graph'" class="center-content">
          <div v-show="loading" class="loading-overlay">
            <NSpin description="加载中..." />
          </div>
          <DesignCanvas :graph="graph" @node-dblclick="handleNodeDblClick" />
          <!-- 小地图容器 -->
          <div id="minimap-container" class="minimap-container" />
        </div>

        <!-- 流程文件 -->
        <div v-show="currentWizardStep === 'file'" class="center-content">
          <ProcessFile
            :process-id="processId"
            :initial-data="processFileData"
            @change="handleFileChange"
            @save="handleFileSave"
          />
        </div>

        <!-- 流程属性 -->
        <div v-show="currentWizardStep === 'property'" class="center-content">
          <ProcessProperty
            :process-id="processId"
            :initial-data="processPropertyData"
            :user-options="userOptions"
            :dept-options="deptOptions"
            :role-options="roleOptions"
            :post-options="postOptions"
            @change="handlePropertyChange"
            @save="handlePropertySave"
          />
        </div>

        <!-- 规范检查（点击时弹窗显示） -->
        <div v-show="currentWizardStep === 'validation'" class="center-content center-validation">
          <div class="validation-placeholder">
            <SvgIcon icon="material-symbols:checklist" :size="64" class="placeholder-icon" />
            <p>点击"规范检查"步骤查看检查结果</p>
          </div>
        </div>

        <!-- 提交审批 -->
        <div v-show="currentWizardStep === 'submit'" class="center-content center-submit">
          <div class="submit-placeholder">
            <SvgIcon icon="material-symbols:send-outline" :size="64" class="placeholder-icon" />
            <p>准备提交审批</p>
            <p class="placeholder-tip">请在左侧向导中点击"提交审批"按钮</p>
          </div>
        </div>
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

.center-content {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  background-color: rgb(var(--container-bg-color));
}

.center-validation,
.center-submit {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--n-color);
}

.validation-placeholder,
.submit-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--n-text-color-3);

  .placeholder-icon {
    color: var(--n-primary-color);
    opacity: 0.5;
  }

  p {
    margin: 0;
    font-size: 16px;
    color: var(--n-text-color-2);
  }

  .placeholder-tip {
    font-size: 13px;
    color: var(--n-text-color-3);
  }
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
