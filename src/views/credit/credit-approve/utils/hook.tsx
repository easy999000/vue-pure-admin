import { reactive, ref, onMounted, h, toRaw } from "vue";
import type { PaginationProps } from "@pureadmin/table";

import {
  api,
  type LaborInfoParam,
  type EnquiryGroupPageParam,
  type GetLaborGetLaborInfoPageApiParams,
  type LeaseParam
} from "@/api";
import editForm from "../form.vue";
import { addDialog, closeDialog } from "@/components/ReDialog";
import { message } from "@/utils/message";
import { deviceDetection } from "@pureadmin/utils";
import { ElMessageBox } from "element-plus";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import View from "~icons/ep/view";
import WorkflowStepsList from "@/views/components/workflow-steps-list.vue";
export function useHook() {
  const searchForm: GetLaborGetLaborInfoPageApiParams = reactive({});
  const pagination = reactive<PaginationProps>({
    total: 0,
    pageSize: 10,
    currentPage: 1,
    background: true
  });
  const loading = ref(false);
  const dataList = ref([]);
  const curRow = ref();
  const formRef = ref();
  const pageName = ref("付款的审核");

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
      label: "申请人",
      prop: "AccountName"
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
      label: "状态",
      prop: "StatusName"
    },
    {
      label: "供应商名称",
      prop: "PartBName"
    },
    {
      label: "开户行",
      prop: "PartBBank"
    },
    {
      label: "账户名称",
      prop: "PartBBankUser"
    },
    {
      label: "申请付款金额",
      prop: "TotalAmount"
    },
    {
      label: "操作",
      width: 210,
      slot: "operation"
    }
  ];
  function openWorkflowSteps(row) {
    const flowType = 8;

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
    ///GetCreditPayInfoApprovalPage
    const { Code, Data } =
      await api.api.get_Credit_GetCreditPayInfoApprovalPage({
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

  function openDialog(title = "新增", row?: LeaseParam) {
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
            try {
              ////// CreditPayInfoReject
              const res = await api.api.post_Credit_CreditPayInfoReject(
                options.props.formInline
              );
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
            try {
              ///CreditPayInfoApprove
              const res = await api.api.post_Credit_CreditPayInfoApprove(
                options.props.formInline
              );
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
      ],
      beforeSure: (done, { options }) => {
        const curData = options.props.formInline as LaborInfoParam;
        function chores(res2: any) {
          if (res2.Code !== 0) {
            message(`操作失败，${res2.Message}`, { type: "error" });
            return;
          }
          message(`您${title}了任务名称为${curData.Title}的这条数据`, {
            type: "success"
          });
          done(); // 关闭弹框
          onSearch(); // 刷新表格数据
        }
        // 表单规则校验通过  ///////LaborChangeApprove
        api.api.post_Labor_LaborChangeApprove(toRaw(curData)).then(res => {
          // 实际开发先调用修改接口，再进行下面操作
          chores(res);
        });
      }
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
