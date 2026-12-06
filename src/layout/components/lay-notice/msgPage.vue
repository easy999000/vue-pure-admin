<script setup lang="ts">
import { ref, onMounted } from "vue";
import { api, type Sysmessage } from "@/api";
import { message } from "@/utils/message";

defineOptions({
  name: "MessageIndex"
});

const loading = ref(false);
const markLoading = ref(false);
const tableRef = ref();
const dataList = ref<Sysmessage[]>([]);
const selectedRows = ref<Sysmessage[]>([]);

const formatTime = (value?: string) =>
  value ? value.replace("T", " ").slice(0, 19) : "";

const loadData = async () => {
  loading.value = true;
  try {
    const { Code, Data } = await api.api.get_Common_GetSysMsgPage({
      PageNumber: 1,
      PageSize: 50
    });
    if (Code === 0) {
      dataList.value = Data?.Data ?? [];
    }
  } catch (error) {
    console.error("加载系统消息失败:", error);
  } finally {
    loading.value = false;
  }
};

const handleSelectionChange = (rows: Sysmessage[]) => {
  selectedRows.value = rows;
};

const handleMarkAsRead = async () => {
  const ids = selectedRows.value
    .map(row => row.ID)
    .filter((id): id is number => id != null);

  if (ids.length === 0) {
    message("请先选择要标记已读的消息", { type: "warning" });
    return;
  }

  markLoading.value = true;
  try {
    const res = await api.api.post_Common_ReadMessage(ids);
    if (res.Code === 0) {
      message("标记已读成功", { type: "success" });
      tableRef.value?.clearSelection();
      selectedRows.value = [];
      await loadData();
    } else {
      message(`标记已读失败，${res.Message ?? "请稍后重试"}`, { type: "error" });
    }
  } catch (error) {
    console.error("标记已读失败:", error);
  } finally {
    markLoading.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="p-4">
    <el-card shadow="never">
      <template #header>
        <div class="flex-bc">
          <span class="text-base font-medium">消息中心</span>
          <div>
            <el-button
              type="primary"
              size="small"
              :disabled="selectedRows.length === 0"
              :loading="markLoading"
              @click="handleMarkAsRead"
            >
              标记已读
            </el-button>
            <el-button size="small" @click="loadData">刷新</el-button>
          </div>
        </div>
      </template>

      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="dataList"
        border
        stripe
        row-key="ID"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" reserve-selection />
        <el-table-column prop="ID" label="ID" width="80" />
        <el-table-column
          prop="Msg"
          label="消息内容"
          min-width="260"
          show-overflow-tooltip
        />
        <el-table-column prop="StatusName" label="状态" width="120" />
        <el-table-column label="时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.CreateTime) }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>
