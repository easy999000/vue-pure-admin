<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { api, type ProjectItemStatistics } from "@/api";

interface Props {
  projectId: number;
  projectName?: string | null;
}

type StatisticField = keyof ProjectItemStatistics;

interface StatisticColumn {
  prop: StatisticField;
  label: string;
  minWidth: number;
  fixed?: "left";
}

interface StatisticsTreeRow extends ProjectItemStatistics {
  _rowKey: string;
  children: StatisticsTreeRow[];
}

const props = defineProps<Props>();

const columnLabels: Record<StatisticField, string> = {
  ID: "ID",
  ProjectID: "项目 ID",
  MaterialID: "材料 ID",
  RowType: "行类型",
  SerialNumber: "序号",
  Code: "任务编码",
  Name: "任务名称",
  Describe: "描述",
  Notes: "备注",
  PreQuantity: "预算数量",
  Ext1: "扩展字段",
  Loss: "损耗率",
  MaxQuantity: "最大数量",
  Unit: "单位",
  PreMaterialUnitPrice: "材料预算单价",
  PreMaterialTotalPrice: "材料预算总价",
  MaterialUnitPrice: "材料实际单价",
  MaterialTotalPrice: "材料实际总价",
  MaterialTotalPrice_baoxiao: "材料报销总价",
  MaterialTotalPrice_guazhang: "材料挂账总价",
  PreAuxiliaryUnitPrice: "辅材预算单价",
  PreAuxiliaryTotalPrice: "辅材预算总价",
  AuxiliaryUnitPrice: "辅材实际单价",
  AuxiliaryTotalPrice: "辅材实际总价",
  AuxiliaryTotalPrice_baoxiao: "辅材报销总价",
  AuxiliaryTotalPrice_guazhang: "辅材挂账总价",
  PreInstrumentUnitPrice: "仪器预算单价",
  PreInstrumentTotalPrice: "仪器预算总价",
  InstrumentUnitPrice: "仪器实际单价",
  InstrumentTotalPrice: "仪器实际总价",
  InstrumentTotalPrice_baoxiao: "仪器报销总价",
  InstrumentTotalPrice_guazhang: "仪器挂账总价",
  PreLaborUnitPrice: "人工预算单价",
  PreLaborTotalPrice: "人工预算总价",
  LaborUnitPrice: "人工实际单价",
  LaborTotalPrice: "人工实际总价",
  LaborTotalPrice_baoxiao: "人工报销总价",
  LaborTotalPrice_guazhang: "人工挂账总价",
  LeaseUnitPrice: "租赁实际单价",
  LeaseTotalPrice: "租赁实际总价",
  LeaseTotalPrice_baoxiao: "租赁报销总价",
  LeaseTotalPrice_guazhang: "租赁挂账总价",
  CoordinationUnitPrice: "协作实际单价",
  CoordinationTotalPrice: "协作实际总价",
  CoordinationTotalPrice_baoxiao: "协作报销总价",
  CoordinationTotalPrice_guazhang: "协作挂账总价",
  ManageRate: "管理费率",
  ProfitRate: "利润率",
  ManagePrice: "管理费",
  Profit: "利润",
  UnitPrice: "综合单价",
  TotalPrice: "综合总价",
  UpdateTime: "更新时间"
};

const statistics = ref<ProjectItemStatistics[]>([]);
const loading = ref(false);
const loadFailed = ref(false);

const hiddenFields = new Set<StatisticField>([
  "ID",
  "SerialNumber",
  "ProjectID",
  "MaterialID"
]);

const treeData = computed<StatisticsTreeRow[]>(() => {
  const rows: StatisticsTreeRow[] = [];
  let currentTask: StatisticsTreeRow | null = null;

  statistics.value.forEach((item, index) => {
    const row: StatisticsTreeRow = {
      ...item,
      _rowKey: `${item.ID ?? "row"}-${index}`,
      children: []
    };

    if (item.RowType === "材料" && currentTask) {
      currentTask.children.push(row);
      return;
    }

    rows.push(row);
    currentTask = item.RowType === "任务" ? row : null;
  });

  return rows;
});

const columns = computed<StatisticColumn[]>(() => {
  const responseFields = new Set<StatisticField>();

  statistics.value.forEach(item => {
    (Object.keys(item) as StatisticField[]).forEach(field => {
      responseFields.add(field);
    });
  });

  return (Object.keys(columnLabels) as StatisticField[])
    .filter(field => responseFields.has(field) && !hiddenFields.has(field))
    .map((field, index) => ({
      prop: field,
      label: columnLabels[field],
      minWidth: Math.max(columnLabels[field].length * 18 + 32, 110),
      fixed: index === 0 ? "left" : undefined
    }));
});

function formatCellValue(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return String(value);
}

function getRowClassName({ row }: { row: StatisticsTreeRow }) {
  if (row.RowType === "任务") {
    return "statistics-row--task";
  }

  if (row.RowType === "材料") {
    return "statistics-row--material";
  }

  return "";
}

async function loadStatistics() {
  loading.value = true;
  loadFailed.value = false;

  try {
    const response = await api.api.get_Project_GetProjectStatistics({
      ID: props.projectId
    });
    statistics.value = response.Data ?? [];
  } catch {
    statistics.value = [];
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}

watch(() => props.projectId, loadStatistics, { immediate: true });
</script>

<template>
  <div class="project-statistics">
    <div class="statistics-header">
      <span>项目：{{ projectName || "-" }}</span>
      <span v-if="!loading && !loadFailed">
        共 {{ statistics.length }} 条统计记录
      </span>
    </div>

    <el-table
      v-loading="loading"
      :data="treeData"
      border
      stripe
      row-key="_rowKey"
      default-expand-all
      :tree-props="{ children: 'children' }"
      :row-class-name="getRowClassName"
      max-height="65vh"
      :header-cell-style="{
        background: 'var(--el-fill-color-light)',
        color: 'var(--el-text-color-primary)'
      }"
    >
      <el-table-column
        v-for="column in columns"
        :key="column.prop"
        :prop="column.prop"
        :label="column.label"
        :min-width="column.minWidth"
        :fixed="column.fixed"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-tag
            v-if="column.prop === 'RowType'"
            :type="
              row.RowType === '任务'
                ? 'primary'
                : row.RowType === '材料'
                  ? 'success'
                  : 'info'
            "
            effect="plain"
            size="small"
          >
            {{ formatCellValue(row[column.prop]) }}
          </el-tag>
          <span v-else>{{ formatCellValue(row[column.prop]) }}</span>
        </template>
      </el-table-column>

      <template #empty>
        <el-empty
          :description="
            loadFailed ? '项目统计数据加载失败' : '暂无项目统计数据'
          "
          :image-size="90"
        >
          <el-button v-if="loadFailed" type="primary" @click="loadStatistics">
            重新加载
          </el-button>
        </el-empty>
      </template>
    </el-table>
  </div>
</template>

<style lang="scss" scoped>
.project-statistics {
  width: 100%;
}

.statistics-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  color: var(--el-text-color-regular);
  font-size: 14px;
}

:deep(.el-table__row.statistics-row--task > td) {
  background-color: var(--el-fill-color-light);
  font-weight: 600;
}

:deep(.el-table__row.statistics-row--material > td) {
  background-color: var(--el-bg-color);
}
</style>
