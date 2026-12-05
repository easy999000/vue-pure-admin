import { reactive, ref, onMounted, h, toRaw } from "vue";
import type { PaginationProps } from "@pureadmin/table";

import {
  api,
  type EnquiryGroupPageParam,
  type GetProcureGetProcureMaterialApprovePageApiParams,
  type ProcureParam
} from "@/api";
import View from "~icons/ep/view";
import editForm from "../form.vue";
import { addDialog, closeDialog } from "@/components/ReDialog";
import { message } from "@/utils/message";
import { deviceDetection } from "@pureadmin/utils";
import { ElMessageBox } from "element-plus";
import { useRenderIcon } from "@/components/ReIcon/src/hooks.js";
import WorkflowStepsList from "@/views/components/workflow-steps-list.vue";
export function useHook() {
  const searchForm: GetProcureGetProcureMaterialApprovePageApiParams = reactive(
    {}
  );
  const pagination = reactive<PaginationProps>({
    total: 0,
    pageSize: 10,
    currentPage: 1,
    background: true
  });
  const loading = ref(true);
  const dataList = ref([]);
  const curRow = ref();
  const formRef = ref();
  const pageName = ref("采购审核");
  const columns: TableColumnList = [
    {
      label: "标题",
      prop: "Title"
    },
    {
      label: "项目",
      prop: "ProjectName"
    },
    {
      label: "状态",
      prop: "StatusName"
    },
    {
      label: "审批角色",
      prop: "ApprovalRoleName",
      cellRenderer: ({ row }) => (
        <div class="flex items-center">
          <span>{row.ApprovalRoleName}</span>
          <el-button
            class="reset-margin"
            link
            type="primary"
            icon={useRenderIcon(View)}
            onClick={() => openWorkflowSteps(row)}
          />
        </div>
      )
    },
    {
      label: "创建时间",
      prop: "CreateTime"
    },
    {
      label: "操作",
      width: 210,
      slot: "operation"
    }
  ];
  const resetForm = formEl => {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  };
  function handleDelete(row) {
    onDel(row).then(() => {
      onSearch();
    });
    /// message(`您删除了角色名称为${row.name}的这条数据`, { type: "success" });
  }
  async function onDel(row?: EnquiryGroupPageParam) {
    loading.value = true;
    function chores() {
      message(`您删除了${pageName.value}名称为${row.Name}的这条数据`, {
        type: "success"
      });
      ///   onSearch(); // 刷新表格数据
    }

    const res = await api.api.post_Enquiry_DelEnquiryGroupByID(toRaw(row));
    if (res.Code === 0) {
      chores();
    } else {
      message(`删除失败，${res.Message}`, { type: "error" });
    }
  }
  /** 高亮当前权限选中行 */
  function rowStyle({ row: { id } }) {
    return {
      cursor: "pointer",
      background: id === curRow.value?.id ? "var(--el-fill-color-light)" : ""
    };
  }
  onMounted(async () => {
    onSearch();
  });
  async function onSearch() {
    loading.value = true;
    ////GetProcureMaterialApprovePageApi
    const { Code, Data } =
      await api.api.get_Procure_GetProcureMaterialApprovePageApi({
        PageSize: pagination.pageSize,
        PageNumber: pagination.currentPage,
        Count: pagination.total,
        ...toRaw(searchForm)
      });
    if (Code === 0) {
      dataList.value = Data.Data;
      pagination.total = Data.Count;
      pagination.pageSize = Data.PageSize;
      pagination.currentPage = Data.PageNumber;
    }

    setTimeout(() => {
      loading.value = false;
    }, 500);
  }
  function openWorkflowSteps(row) {
    const flowType = 2; // 1:劳务 2:采购 3:租赁 4:办公 5:公文

    addDialog({
      title: `${pageName.value}审批流程`,
      width: "60%",
      draggable: true,
      fullscreen: deviceDetection(),
      fullscreenIcon: true,
      hideFooter: true,
      contentRenderer: () =>
        h(WorkflowStepsList, {
          FlowType: flowType,
          ProjectId: row?.ProjectID
        })
    });
  }
  function handleSizeChange(val: number) {
    pagination.pageSize = val;
    onSearch();
    console.log(`${val} items per page`);
  }

  function handleCurrentChange(val: number) {
    pagination.currentPage = val;
    onSearch();
    console.log(`current page: ${val}`);
  }

  function handleSelectionChange(val) {
    console.log("handleSelectionChange", val);
  }

  function openDialog(title = "新增", row?: ProcureParam) {
    addDialog({
      title: `${title}${pageName.value}`,
      props: {
        formInline: {
          ...row,
          higherDeptOptions: []
        }
      },
      width: "80%",
      draggable: true,
      fullscreen: deviceDetection(),
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: () => h(editForm, { ref: formRef, formInline: null }),
      footerButtons: [
        {
          label: "拒绝",
          type: "danger",
          plain: true,
          size: "large",
          btnClick: async ({ dialog: { options, index } }) => {
            try {
              await ElMessageBox.confirm(
                "确定要拒绝该审批吗？拒绝后将无法恢复。",
                "拒绝确认",
                {
                  confirmButtonText: "确定拒绝",
                  cancelButtonText: "取消",
                  confirmButtonClass: "el-button--danger",
                  type: "warning",
                  center: true,
                  distinguishCancelAndClose: true,
                  closeOnClickModal: false
                }
              );
            } catch {
              return;
            }
            const param: ProcureParam = { ID: row?.ID };
            try {
              const res =
                await api.api.post_Procure_ProcureMaterialReject(param);
              if (res.Code === 0) {
                message(`您已拒绝该${pageName.value}`, { type: "success" });
                closeDialog(options, index, { command: "sure" });
                onSearch();
              } else {
                message(`操作失败，${res.Message}`, { type: "error" });
              }
            } catch {
              message(`操作失败`, { type: "error" });
            }
          }
        },
        {
          label: "同意",
          type: "success",
          size: "large",
          btnClick: async ({ dialog: { options, index } }) => {
            try {
              await ElMessageBox.confirm("确定要通过该审批吗？", "同意确认", {
                confirmButtonText: "确定同意",
                cancelButtonText: "取消",
                confirmButtonClass: "el-button--success",
                type: "success",
                center: true,
                distinguishCancelAndClose: true,
                closeOnClickModal: false
              });
            } catch {
              return;
            }
            const param: ProcureParam = {
              ID: row?.ID,
              ApprovalNotes: options?.props?.formInline.ApprovalNotes
            };
            console.log("同意审批参数：", param, options?.props);
            try {
              const res =
                await api.api.post_Procure_ProcureMaterialApproveApi(param);
              if (res.Code === 0) {
                message(`您已同意该${pageName.value}`, { type: "success" });
                closeDialog(options, index, { command: "sure" });
                onSearch();
              } else {
                message(`操作失败，${res.Message}`, { type: "error" });
              }
            } catch {
              message(`操作失败`, { type: "error" });
            }
          }
        }
      ]
    });
  }
  return {
    searchForm,
    onSearch,
    columns,
    dataList,
    curRow,
    pagination,
    resetForm,
    rowStyle,
    openDialog,
    handleSizeChange,
    handleCurrentChange,
    handleSelectionChange,
    handleDelete,
    pageName,
    loading
  };
}
