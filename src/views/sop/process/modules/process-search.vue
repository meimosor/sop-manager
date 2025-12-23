<script setup lang="ts">
/**
 * 流程搜索组件
 * @description 流程列表搜索条件，架构过滤由左侧树控制
 */
import { useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'ProcessSearch'
});

interface Emits {
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { validate, restoreValidation } = useNaiveForm();

const model = defineModel<Api.Sop.ProcessSearchParams>('model', { required: true });

/** 状态选项 */
const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '待审批', value: 'pending' },
  { label: '已发布', value: 'published' },
  { label: '已归档', value: 'archived' }
];

/**
 * 重置搜索条件（保留 architectureId）
 */
function resetModel() {
  model.value.processName = null;
  model.value.processCode = null;
  model.value.processStatus = null;
}

/**
 * 重置并搜索
 */
async function reset() {
  await restoreValidation();
  resetModel();
  emit('search');
}

/**
 * 执行搜索
 */
async function search() {
  await validate();
  emit('search');
}
</script>

<template>
  <NCard :bordered="false" size="small" class="card-wrapper">
    <NCollapse>
      <NCollapseItem title="搜索条件" name="process-search">
        <NForm :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="流程名称" path="processName" class="pr-24px">
              <NInput v-model:value="model.processName" placeholder="请输入流程名称" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="流程编号" path="processCode" class="pr-24px">
              <NInput v-model:value="model.processCode" placeholder="请输入流程编号" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="状态" path="processStatus" class="pr-24px">
              <NSelect
                v-model:value="model.processStatus"
                :options="statusOptions"
                placeholder="请选择状态"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" class="pr-24px">
              <NSpace class="w-full" justify="end">
                <NButton @click="reset">
                  <template #icon>
                    <icon-ic-round-refresh class="text-icon" />
                  </template>
                  重置
                </NButton>
                <NButton type="primary" ghost @click="search">
                  <template #icon>
                    <icon-ic-round-search class="text-icon" />
                  </template>
                  搜索
                </NButton>
              </NSpace>
            </NFormItemGi>
          </NGrid>
        </NForm>
      </NCollapseItem>
    </NCollapse>
  </NCard>
</template>

<style scoped></style>
