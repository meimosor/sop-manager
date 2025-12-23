<script setup lang="ts">
/**
 * 流程架构树组件
 * @description 显示架构+流程的混合树结构，支持搜索、展开、选中
 */
import { h, onMounted, ref, watch } from 'vue';
import { NEmpty, NInput, NSpin, NTag, NTree, useMessage } from 'naive-ui';
import type { TreeOption } from 'naive-ui';
import { fetchGetArchitectureProcessTree } from '@/service/api/sop/architecture';
import SvgIcon from '@/components/custom/svg-icon.vue';

defineOptions({
  name: 'ProcessTree'
});

interface Emits {
  /** 选中架构节点 */
  (e: 'selectArchitecture', architectureId: number): void;
  /** 选中流程节点 */
  (e: 'selectProcess', processId: number): void;
  /** 清除选中 */
  (e: 'clearSelection'): void;
}

const emit = defineEmits<Emits>();
const message = useMessage();

// 状态
const loading = ref(false);
const treeData = ref<TreeOption[]>([]);
const selectedKeys = ref<string[]>([]);
const expandedKeys = ref<string[]>([]);
const searchKeyword = ref('');

// 原始数据缓存（用于搜索过滤）
const rawTreeData = ref<TreeOption[]>([]);

/** 流程状态标签配置 */
const processStatusConfig: Record<
  string,
  { type: 'default' | 'info' | 'success' | 'warning' | 'error'; label: string }
> = {
  draft: { type: 'default', label: '草稿' },
  pending: { type: 'warning', label: '待审' },
  published: { type: 'success', label: '发布' },
  archived: { type: 'info', label: '归档' }
};

/**
 * 加载架构流程树数据
 */
async function loadTreeData() {
  loading.value = true;
  try {
    const { data } = await fetchGetArchitectureProcessTree();
    rawTreeData.value = transformToTreeOptions(data || []);
    treeData.value = rawTreeData.value;
    // 默认展开第一层
    if (treeData.value.length > 0) {
      expandedKeys.value = treeData.value.map(item => String(item.key));
    }
  } catch {
    message.error('加载架构流程树失败');
  } finally {
    loading.value = false;
  }
}

/**
 * 转换为 NTree 所需的数据格式
 * @description 后端返回的树节点使用 label 字段作为名称，需要适配
 */
function transformToTreeOptions(nodes: any[]): TreeOption[] {
  return nodes.map(node => {
    // 兼容后端返回的 label 字段（TreeBuildUtils 生成的树使用 label）
    const nodeName = node.name || node.label || '';
    const nodeCode = node.code || '';

    return {
      key: String(node.id),
      label: nodeName,
      children: node.children ? transformToTreeOptions(node.children) : undefined,
      isLeaf: !node.children || node.children.length === 0,
      // 自定义数据
      raw: {
        id: node.id,
        parentId: node.parentId,
        name: nodeName,
        code: nodeCode,
        nodeType: node.nodeType,
        architectureType: node.architectureType,
        icon: node.icon,
        iconColor: node.iconColor,
        status: node.status,
        processStatus: node.processStatus,
        version: node.version,
        originalId: node.originalId
      }
    };
  });
}

/**
 * 搜索过滤树节点
 */
function filterTree(nodes: TreeOption[], keyword: string): TreeOption[] {
  if (!keyword) return nodes;

  const result: TreeOption[] = [];
  for (const node of nodes) {
    const raw = node.raw as any;
    const matchSelf =
      raw.name?.toLowerCase().includes(keyword.toLowerCase()) ||
      raw.code?.toLowerCase().includes(keyword.toLowerCase());

    let filteredChildren: TreeOption[] | undefined;
    if (node.children) {
      filteredChildren = filterTree(node.children, keyword);
    }

    if (matchSelf || (filteredChildren && filteredChildren.length > 0)) {
      result.push({
        ...node,
        children: filteredChildren
      });
    }
  }
  return result;
}

/**
 * 处理树节点选中
 */
function handleSelect(keys: string[], _option: Array<TreeOption | null>) {
  selectedKeys.value = keys;

  if (keys.length === 0) {
    emit('clearSelection');
    return;
  }

  const key = keys[0];

  // 查找节点数据
  const node = findNodeByKey(treeData.value, key);
  if (!node) return;

  const raw = node.raw as any;
  if (raw.nodeType === 'process') {
    // 流程节点：originalId 是真实的流程ID
    emit('selectProcess', raw.originalId);
  } else {
    // 架构节点：originalId 是真实的架构ID
    emit('selectArchitecture', raw.originalId);
  }
}

/**
 * 根据 key 查找节点
 */
function findNodeByKey(nodes: TreeOption[], key: string): TreeOption | null {
  for (const node of nodes) {
    if (String(node.key) === key) return node;
    if (node.children) {
      const found = findNodeByKey(node.children, key);
      if (found) return found;
    }
  }
  return null;
}

/**
 * 刷新树数据
 */
function refresh() {
  selectedKeys.value = [];
  emit('clearSelection');
  loadTreeData();
}

/**
 * 渲染树节点前缀图标
 */
function renderPrefix({ option }: { option: TreeOption }) {
  const raw = option.raw as any;

  if (raw.nodeType === 'process') {
    // 流程节点图标
    return h(SvgIcon, {
      icon: 'ant-design:apartment-outlined',
      class: 'text-primary'
    });
  }

  // 架构节点图标 - 根据 architectureType 映射默认图标
  const defaultIconMap: Record<string, string> = {
    folder: 'ant-design:folder-outlined',
    group: 'ant-design:appstore-outlined',
    process: 'ant-design:file-outlined'
  };

  // 数据库中存储的简短图标名称映射到完整的 ant-design 图标名称
  const iconNameMap: Record<string, string> = {
    'shopping-cart': 'ant-design:shopping-cart-outlined',
    'shopping-bag': 'ant-design:shopping-outlined',
    tool: 'ant-design:tool-outlined',
    dollar: 'ant-design:dollar-outlined',
    team: 'ant-design:team-outlined',
    'safety-certificate': 'ant-design:safety-certificate-outlined',
    user: 'ant-design:user-outlined',
    'file-text': 'ant-design:file-text-outlined',
    calculator: 'ant-design:calculator-outlined',
    shop: 'ant-design:shop-outlined',
    'file-add': 'ant-design:file-add-outlined',
    import: 'ant-design:import-outlined',
    calendar: 'ant-design:calendar-outlined',
    thunderbolt: 'ant-design:thunderbolt-outlined',
    setting: 'ant-design:setting-outlined',
    rise: 'ant-design:rise-outlined',
    fall: 'ant-design:fall-outlined',
    wallet: 'ant-design:wallet-outlined',
    'user-add': 'ant-design:user-add-outlined',
    login: 'ant-design:login-outlined',
    'bar-chart': 'ant-design:bar-chart-outlined',
    'check-circle': 'ant-design:check-circle-outlined',
    audit: 'ant-design:audit-outlined',
    'file-done': 'ant-design:file-done-outlined',
    folder: 'ant-design:folder-outlined',
    appstore: 'ant-design:appstore-outlined',
    file: 'ant-design:file-outlined'
  };

  // 确定最终使用的图标
  let finalIcon = defaultIconMap[raw.architectureType] || 'ant-design:folder-outlined';

  if (raw.icon) {
    // 如果数据库中有图标，尝试映射
    finalIcon = iconNameMap[raw.icon] || `ant-design:${raw.icon}-outlined`;
  }

  return h(SvgIcon, {
    icon: finalIcon,
    style: raw.iconColor ? { color: raw.iconColor } : undefined
  });
}

/**
 * 渲染树节点后缀（流程状态标签）
 */
function renderSuffix({ option }: { option: TreeOption }) {
  const raw = option.raw as any;

  if (raw.nodeType !== 'process' || !raw.processStatus) {
    return null;
  }

  const config = processStatusConfig[raw.processStatus];
  if (!config) return null;

  return h(
    NTag,
    {
      type: config.type,
      size: 'tiny',
      round: true
    },
    () => config.label
  );
}

// 监听搜索关键词变化
watch(searchKeyword, keyword => {
  treeData.value = filterTree(rawTreeData.value, keyword);
  // 搜索时展开所有匹配节点
  if (keyword) {
    expandedKeys.value = getAllKeys(treeData.value);
  }
});

/**
 * 获取所有节点的 key
 */
function getAllKeys(nodes: TreeOption[]): string[] {
  const keys: string[] = [];
  for (const node of nodes) {
    keys.push(String(node.key));
    if (node.children) {
      keys.push(...getAllKeys(node.children));
    }
  }
  return keys;
}

// 暴露方法
defineExpose({
  refresh
});

// 初始化
onMounted(() => {
  loadTreeData();
});
</script>

<template>
  <div class="process-tree h-full flex flex-col">
    <!-- 搜索框 -->
    <div class="search-box mb-12px flex-shrink-0">
      <NInput v-model:value="searchKeyword" placeholder="搜索架构/流程" clearable @clear="searchKeyword = ''">
        <template #prefix>
          <SvgIcon icon="ant-design:search-outlined" />
        </template>
      </NInput>
    </div>

    <!-- 树组件 -->
    <div class="tree-container flex-1 overflow-auto">
      <NSpin :show="loading">
        <NTree
          v-if="treeData.length > 0"
          :data="treeData"
          :selected-keys="selectedKeys"
          :expanded-keys="expandedKeys"
          :render-prefix="renderPrefix"
          :render-suffix="renderSuffix"
          block-line
          expand-on-click
          selectable
          @update:selected-keys="handleSelect"
          @update:expanded-keys="(keys: string[]) => (expandedKeys = keys)"
        />
        <NEmpty v-else description="暂无数据" />
      </NSpin>
    </div>
  </div>
</template>

<style scoped lang="scss">
.process-tree {
  :deep(.n-tree-node-content) {
    padding: 4px 0;
  }
}

.tree-container {
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 0, 0, 0.15) transparent;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background-color: rgba(0, 0, 0, 0.15);
    border-radius: 3px;
  }
}
</style>
