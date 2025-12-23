<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

/**
 * 流程查看器
 * @description 只读模式查看流程图
 */
defineOptions({
  name: 'SopViewer'
});

const route = useRoute();
const processId = computed(() => route.params.id as string);
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <NCard title="流程查看" class="card-wrapper">
      <NEmpty :description="`流程查看器开发中... (流程ID: ${processId})`" />
    </NCard>
  </div>
</template>

<style scoped></style>
