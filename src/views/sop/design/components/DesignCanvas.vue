<script setup lang="ts">
/**
 * 画布组件
 * @description 流程图绑制画布区域，负责事件监听和转发
 */
import { watch } from 'vue';
import type { Graph, Node } from '@antv/x6';

const props = defineProps<{
  graph: Graph | null;
}>();

const emit = defineEmits<{
  (e: 'nodeSelected', node: Node | null): void;
  (e: 'nodeDblclick', node: Node): void;
  (e: 'graphChange'): void;
}>();

/**
 * 监听画布事件
 * @description 设置节点选中、取消选中、双击、画布变化等事件监听
 */
const setupGraphEvents = () => {
  if (!props.graph) return;

  // 节点选中事件
  props.graph.on('cell:selected', ({ cell }) => {
    if (cell.isNode()) {
      emit('nodeSelected', cell as Node);
    }
  });

  // 取消选中事件
  props.graph.on('cell:unselected', () => {
    const selected = props.graph?.getSelectedCells() || [];
    if (selected.length === 0) {
      emit('nodeSelected', null);
    }
  });

  // 空白区域点击
  props.graph.on('blank:click', () => {
    emit('nodeSelected', null);
  });

  // 节点双击事件 - 打开属性编辑
  props.graph.on('node:dblclick', ({ node }) => {
    emit('nodeDblclick', node);
  });

  // 画布变化事件（用于触发保存提示）
  const changeEvents = ['node:added', 'node:removed', 'edge:added', 'edge:removed', 'node:moved'];
  changeEvents.forEach(event => {
    props.graph!.on(event, () => {
      emit('graphChange');
    });
  });
};

// 监听 graph 变化，设置事件
watch(
  () => props.graph,
  graph => {
    if (graph) {
      setupGraphEvents();
    }
  },
  { immediate: true }
);
</script>

<template>
  <div class="design-canvas">
    <div id="graph-container" class="graph-container" />
  </div>
</template>

<style scoped lang="scss">
.design-canvas {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  // 画布背景适配主题
  background-color: rgb(var(--container-bg-color));
  // 定义网格颜色变量
  --graph-grid-color: #e0e0e0;
}

// 暗黑模式适配
:global(.dark) .design-canvas {
  --graph-grid-color: #3a3a3a;
}

.graph-container {
  width: 100%;
  height: 100%;
}
</style>
