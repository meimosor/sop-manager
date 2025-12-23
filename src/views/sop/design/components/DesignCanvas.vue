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
  (e: 'node-selected', node: Node | null): void;
  (e: 'graph-change'): void;
}>();

/**
 * 监听画布事件
 * @description 设置节点选中、取消选中、画布变化等事件监听
 */
const setupGraphEvents = () => {
  if (!props.graph) return;

  // 节点选中事件
  props.graph.on('cell:selected', ({ cell }) => {
    if (cell.isNode()) {
      emit('node-selected', cell as Node);
    }
  });

  // 取消选中事件
  props.graph.on('cell:unselected', () => {
    const selected = props.graph?.getSelectedCells() || [];
    if (selected.length === 0) {
      emit('node-selected', null);
    }
  });

  // 空白区域点击
  props.graph.on('blank:click', () => {
    emit('node-selected', null);
  });

  // 画布变化事件（用于触发保存提示）
  const changeEvents = [
    'node:added',
    'node:removed',
    'edge:added',
    'edge:removed',
    'node:moved'
  ];
  changeEvents.forEach(event => {
    props.graph!.on(event, () => {
      emit('graph-change');
    });
  });
};

// 监听 graph 变化，设置事件
watch(
  () => props.graph,
  (graph) => {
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
  position: relative;
  background-color: #f8f9fa;
}

.graph-container {
  width: 100%;
  height: 100%;
}
</style>
