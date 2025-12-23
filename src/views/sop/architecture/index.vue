<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import {
  NButton,
  NCard,
  NDescriptions,
  NDescriptionsItem,
  NEmpty,
  NInput,
  NPopconfirm,
  NSpace,
  NSpin,
  NTag,
  NTree,
  useMessage
} from 'naive-ui';
import type { TreeOption } from 'naive-ui';
import { fetchDeleteArchitecture, fetchGetArchitectureList } from '@/service/api/sop/architecture';
import SvgIcon from '@/components/custom/svg-icon.vue';
import ArchitectureDrawer from './modules/architecture-drawer.vue';

/**
 * 流程架构管理
 * @description 左树右详情布局，管理流程架构的树形结构
 */
defineOptions({
  name: 'SopArchitecture'
});

const message = useMessage();

// 状态
const loading = ref(false);
const treeData = ref<TreeOption[]>([]);
const selectedKeys = ref<string[]>([]);
const expandedKeys = ref<string[]>([]);

// 抽屉状态
const drawerVisible = ref(false);
const drawerMode = ref<'add' | 'edit'>('add');
const editData = ref<Api.Sop.Architecture | null>(null);
const parentData = ref<Api.Sop.Architecture | null>(null);

// 搜索条件
const searchParams = reactive({
  architectureName: ''
});

// 节点映射表（用于快速查找选中节点数据）
const nodeMap = ref<Map<string, Api.Sop.Architecture>>(new Map());

/** 当前选中的架构详情 */
const selectedArchitecture = computed(() => {
  if (selectedKeys.value.length === 0) return null;
  return nodeMap.value.get(selectedKeys.value[0]) || null;
});

/**
 * 加载架构树数据
 */
async function loadTreeData() {
  loading.value = true;
  try {
    const { data } = await fetchGetArchitectureList({
      architectureName: searchParams.architectureName || undefined
    });
    const { tree, map } = buildTree(data || []);
    treeData.value = tree;
    nodeMap.value = map;
    // 默认展开第一层
    if (treeData.value.length > 0) {
      expandedKeys.value = treeData.value.map(item => String(item.key));
    }
  } catch {
    message.error('加载架构数据失败');
  } finally {
    loading.value = false;
  }
}

/**
 * 构建树形结构（单次遍历优化）
 * @returns 树结构和节点映射表
 */
function buildTree(list: Api.Sop.Architecture[]): { tree: TreeOption[]; map: Map<string, Api.Sop.Architecture> } {
  const treeMap = new Map<string, TreeOption>();
  const dataMap = new Map<string, Api.Sop.Architecture>();
  const roots: TreeOption[] = [];

  for (const item of list) {
    const id = String(item.architectureId);
    const parentId = String(item.parentId || 0);

    dataMap.set(id, item);

    const node = treeMap.get(id) || { key: id, label: '', children: [] };
    node.label = item.architectureName;
    node.raw = item;
    treeMap.set(id, node);

    if (!item.parentId || item.parentId === 0) {
      roots.push(node);
    } else {
      const parent = treeMap.get(parentId) || { key: parentId, label: '', children: [] };
      if (!treeMap.has(parentId)) treeMap.set(parentId, parent);
      parent.children!.push(node);
    }
  }
  return { tree: roots, map: dataMap };
}

/** 刷新树 */
function handleRefresh() {
  loadTreeData();
}

/** 新增根架构 */
function handleAddRoot() {
  drawerMode.value = 'add';
  editData.value = null;
  parentData.value = null;
  drawerVisible.value = true;
}

/** 新增子架构 */
function handleAddChild() {
  if (!selectedArchitecture.value) {
    message.warning('请先选择一个架构节点');
    return;
  }
  drawerMode.value = 'add';
  editData.value = null;
  parentData.value = selectedArchitecture.value;
  drawerVisible.value = true;
}

/** 编辑架构 */
function handleEdit() {
  if (!selectedArchitecture.value) {
    message.warning('请先选择一个架构节点');
    return;
  }
  drawerMode.value = 'edit';
  editData.value = selectedArchitecture.value;
  parentData.value = null;
  drawerVisible.value = true;
}

/** 删除架构 */
async function handleDelete() {
  if (!selectedArchitecture.value) {
    message.warning('请先选择一个架构节点');
    return;
  }
  try {
    await fetchDeleteArchitecture(selectedArchitecture.value.architectureId);
    message.success('删除成功');
    selectedKeys.value = [];
    loadTreeData();
  } catch {
    // 删除失败
  }
}

/** 级联删除（删除节点及其所有子节点） */
async function handleCascadeDelete() {
  if (!selectedArchitecture.value) {
    message.warning('请先选择一个架构节点');
    return;
  }
  // 级联删除功能待实现
  message.info('级联删除功能开发中');
}

/** 抽屉关闭回调 */
function handleDrawerClose(refresh?: boolean) {
  drawerVisible.value = false;
  if (refresh) {
    loadTreeData();
  }
}

/** 树节点选中 */
function handleTreeSelect(keys: string[]) {
  selectedKeys.value = keys;
}

// 初始化
onMounted(() => {
  loadTreeData();
});
</script>

<template>
  <div class="h-full flex gap-16px">
    <!-- 左侧架构树 -->
    <NCard title="流程架构" class="h-full w-280px flex flex-col flex-shrink-0">
      <template #header-extra>
        <NSpace :size="8">
          <NButton size="small" quaternary @click="handleAddRoot">
            <template #icon>
              <SvgIcon icon="ant-design:plus-outlined" />
            </template>
          </NButton>
          <NButton size="small" quaternary @click="handleCascadeDelete">
            <template #icon>
              <SvgIcon icon="ant-design:delete-outlined" />
            </template>
          </NButton>
          <NButton size="small" quaternary @click="handleRefresh">
            <template #icon>
              <SvgIcon icon="ant-design:reload-outlined" />
            </template>
          </NButton>
        </NSpace>
      </template>

      <!-- 搜索区域 -->
      <div class="mb-12px flex-shrink-0">
        <NInput
          v-model:value="searchParams.architectureName"
          placeholder="输入架构名称"
          clearable
          @keyup.enter="handleRefresh"
          @clear="handleRefresh"
        />
      </div>

      <!-- 架构树（可滚动区域） -->
      <div class="tree-scroll-container flex-1 overflow-auto">
        <NSpin :show="loading">
          <NTree
            v-if="treeData.length > 0"
            :data="treeData"
            :selected-keys="selectedKeys"
            :expanded-keys="expandedKeys"
            block-line
            expand-on-click
            selectable
            @update:selected-keys="handleTreeSelect"
            @update:expanded-keys="(keys: string[]) => (expandedKeys = keys)"
          />
          <NEmpty v-else description="暂无数据" />
        </NSpin>
      </div>
    </NCard>

    <!-- 右侧内容区 -->
    <NCard title="架构详情" class="flex-1">
      <template #header-extra>
        <NSpace v-if="selectedArchitecture" :size="8">
          <NButton size="small" type="primary" @click="handleAddChild">
            <template #icon>
              <SvgIcon icon="ant-design:plus-outlined" />
            </template>
            新增子架构
          </NButton>
          <NButton size="small" @click="handleEdit">
            <template #icon>
              <SvgIcon icon="ant-design:edit-outlined" />
            </template>
            编辑
          </NButton>
          <NPopconfirm @positive-click="handleDelete">
            <template #trigger>
              <NButton size="small" type="error">
                <template #icon>
                  <SvgIcon icon="ant-design:delete-outlined" />
                </template>
                删除
              </NButton>
            </template>
            确定删除该架构吗？
          </NPopconfirm>
        </NSpace>
      </template>

      <NEmpty v-if="!selectedArchitecture" description="请选择左侧架构节点" />
      <NDescriptions v-else label-placement="left" :column="2" bordered>
        <NDescriptionsItem label="架构ID">
          {{ selectedArchitecture.architectureId }}
        </NDescriptionsItem>
        <NDescriptionsItem label="架构名称">
          {{ selectedArchitecture.architectureName }}
        </NDescriptionsItem>
        <NDescriptionsItem label="架构编码">
          {{ selectedArchitecture.architectureCode || '-' }}
        </NDescriptionsItem>
        <NDescriptionsItem label="架构类型">
          <NTag :type="selectedArchitecture.architectureType === 'folder' ? 'info' : 'success'" size="small">
            {{
              selectedArchitecture.architectureType === 'folder'
                ? '文件夹'
                : selectedArchitecture.architectureType === 'group'
                  ? '流程组'
                  : '流程'
            }}
          </NTag>
        </NDescriptionsItem>
        <NDescriptionsItem label="状态">
          <NTag :type="selectedArchitecture.status === '0' ? 'success' : 'error'" size="small">
            {{ selectedArchitecture.status === '0' ? '正常' : '停用' }}
          </NTag>
        </NDescriptionsItem>
        <NDescriptionsItem label="排序">
          {{ selectedArchitecture.orderNum ?? 0 }}
        </NDescriptionsItem>
        <NDescriptionsItem label="负责人">
          {{ selectedArchitecture.leaderName || '-' }}
        </NDescriptionsItem>
        <NDescriptionsItem label="图标">
          {{ selectedArchitecture.icon || '-' }}
        </NDescriptionsItem>
        <NDescriptionsItem label="创建时间" :span="2">
          {{ selectedArchitecture.createTime || '-' }}
        </NDescriptionsItem>
        <NDescriptionsItem label="备注" :span="2">
          {{ selectedArchitecture.remark || '-' }}
        </NDescriptionsItem>
      </NDescriptions>
    </NCard>

    <!-- 新增/编辑抽屉 -->
    <ArchitectureDrawer
      v-model:visible="drawerVisible"
      :mode="drawerMode"
      :data="editData"
      :parent="parentData"
      @close="handleDrawerClose"
    />
  </div>
</template>

<style scoped>
:deep(.n-tree-node-content) {
  padding: 4px 0;
}

/* 修复NCard内容区域flex布局 */
:deep(.n-card__content) {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

/* 自定义滚动条样式 */
.tree-scroll-container {
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 0, 0, 0.15) transparent;
}

.tree-scroll-container::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.tree-scroll-container::-webkit-scrollbar-track {
  background: transparent;
}

.tree-scroll-container::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: 3px;
}

.tree-scroll-container::-webkit-scrollbar-thumb:hover {
  background-color: rgba(0, 0, 0, 0.25);
}
</style>
