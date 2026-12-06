<script setup lang="ts">
import { ref, reactive, onMounted, watch } from "vue";
import { api, type Sysmessage, type GetCommonGetSysMsgPageParams } from "@/api";
import { message } from "@/utils/message";

defineOptions({
  name: "MessageIndex"
});

const loading = ref(false);
const markLoading = ref(false);
const tableRef = ref();
const dataList = ref<Sysmessage[]>([]);
const selectedRows = ref<Sysmessage[]>([]);
const searchStatus = ref<number>();

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
});

const formatTime = (value?: string) =>
  value ? value.replace("T", " ").slice(0, 19) : "";

const loadData = async () => {
  loading.value = true;
  try {
    const query: GetCommonGetSysMsgPageParams = {
      PageNumber: pagination.currentPage,
      PageSize: pagination.pageSize
    };
    if (typeof searchStatus.value === "number") {
      query.Status = searchStatus.value;
    }

    const { Code, Data } = await api.api.get_Common_GetSysMsgPage(query);
    if (Code === 0) {
      dataList.value = Data?.Data ?? [];
      pagination.total = Data?.Count ?? 0;
      pagination.currentPage = Data?.PageNumber ?? pagination.currentPage;
      pagination.pageSize = Data?.PageSize ?? pagination.pageSize;
      selectedRows.value = [];
      tableRef.value?.clearSelection();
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
      message(`标记已读失败，${res.Message ?? "请稍后重试"}`, {
        type: "error"
      });
    }
  } catch (error) {
    console.error("标记已读失败:", error);
  } finally {
    markLoading.value = false;
  }
};

const handleSearch = () => {
  pagination.currentPage = 1;
  loadData();
};

const handleSizeChange = () => {
  pagination.currentPage = 1;
  loadData();
};

const handleCurrentChange = () => {
  loadData();
};

watch(searchStatus, () => {
  handleSearch();
});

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
          <div class="flex items-center">
            <el-select
              v-model="searchStatus"
              placeholder="状态"
              clearable
              class="w-36! mr-3"
            >
              <el-option label="未读" :value="0" />
              <el-option label="已读" :value="1" />
            </el-select>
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
        <el-table-column type="selection" width="55" />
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

      <div class="mt-4 flex justify-end">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>
