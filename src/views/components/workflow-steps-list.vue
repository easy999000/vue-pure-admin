<script setup lang="ts">
import { ref, watch } from "vue";
import { api, type WorkflowStep } from "@/api";

defineOptions({
  name: "WorkflowStepsList"
});

interface WorkflowStepsListProps {
  /** 流程类型 */
  FlowType?: number;
  /** 项目 ID */
  ProjectId?: number;
}

const props = withDefaults(defineProps<WorkflowStepsListProps>(), {
  FlowType: undefined,
  ProjectId: undefined
});

const loading = ref(false);
const steps = ref<WorkflowStep[]>([]);

const loadSteps = async () => {
  // FlowType、ProjectId 未传入时不请求，并清空已有数据
  if (props.FlowType === undefined || props.ProjectId === undefined) {
    steps.value = [];
    return;
  }

  loading.value = true;
  try {
    const res = await api.api.post_System_GetWorkflowConfigList({
      FlowType: props.FlowType,
      ProjectId: props.ProjectId
    });
    steps.value = res.Data?.Workflow_steps ?? [];
  } catch (error) {
    steps.value = [];
    console.error("获取流程步骤失败:", error);
  } finally {
    loading.value = false;
  }
};

watch(() => [props.FlowType, props.ProjectId], loadSteps, { immediate: true });
</script>

<template>
  <el-table
    v-loading="loading"
    :data="steps"
    border
    stripe
    empty-text="暂无流程步骤"
  >
    <el-table-column type="index" label="序号" width="70" align="center" />
    <el-table-column prop="Sort" label="步骤" width="90" align="center" />
    <el-table-column
      prop="RoleName"
      label="审批角色"
      min-width="140"
      show-overflow-tooltip
    />
    <el-table-column
      prop="RelUserName"
      label="关联用户"
      min-width="160"
      show-overflow-tooltip
    />
  </el-table>
</template>
