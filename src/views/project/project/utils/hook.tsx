import { reactive, ref, onMounted, h, toRaw } from "vue";
import type { PaginationProps } from "@pureadmin/table";

import { api, type Projectinfo, type ProjectItemPageParam } from "@/api";
import type { FormItemProps, relAccountProps } from "../utils/types";
import editForm from "../form.vue";
import relAccountForm from "../rel-account.vue";
import projectStatistics from "../statistics.vue";
import { addDialog } from "@/components/ReDialog";
import { message } from "@/utils/message";
import { deviceDetection } from "@pureadmin/utils";
export function useHook() {
  const searchForm = reactive({
    Name: "",
    StartDateStart: "",
    StartDateEnd: ""
  });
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
  const columns: TableColumnList = [
    {
      label: "项目名称",
      prop: "Name"
    },
    {
      label: "开始日期",
      prop: "StartDate"
    },
    {
      label: "结束日期",
      prop: "EndDate"
    },
    {
      label: "管理费率",
      prop: "ManageRate"
    },
    {
      label: "利率率",
      prop: "ProfitRate"
    },
    {
      label: "备注",
      prop: "Notes"
    },
    {
      label: "操作",
      width: 260,
      slot: "operation"
    }
  ];
  const resetForm = formEl => {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  };
  function handleDelete(row) {
    onDel(row).then(_res => {
      onSearch();
    });
    /// message(`您删除了角色名称为${row.name}的这条数据`, { type: "success" });
  }
  async function onDel(row?: ProjectItemPageParam) {
    loading.value = true;
    function chores() {
      message(`您删除了'${row.Name}'的这条数据`, {
        type: "success"
      });
      ///   onSearch(); // 刷新表格数据
    }

    const res = await api.api.post_Project_DelProjectItemByID(toRaw(row));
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
    const { Code, Data } = await api.api.get_Project_GetProjectPage({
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

  function openRelAccount(row?: FormItemProps) {
    addDialog({
      title: `关联账号`,
      props: {
        formInline: {
          ...row,
          ProjectId: row?.ID,
          higherDeptOptions: []
        }
      },
      width: "40%",
      draggable: true,
      fullscreen: deviceDetection(),
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: () =>
        h(relAccountForm, { ref: formRef, formInline: null }),
      beforeSure: (done, { options }) => {
        // const FormRef = formRef.value.getRef();
        const curData = options.props as relAccountProps;
        function chores() {
          done(); // 关闭弹框
          onSearch(); // 刷新表格数据
        }

        console.log("curData", curData);
        // 表单规则校验通过

        api.api
          .post_Project_SaveProjectAccountRelations(toRaw(curData.formInline))
          .then(() => {
            // 实际开发先调用修改接口，再进行下面操作
            chores();
          });
      }
    });
  }
  function openProjectStatistics(row?: Projectinfo) {
    if (!row?.ID) {
      message("项目信息不完整，无法查看项目统计", { type: "warning" });
      return;
    }

    addDialog({
      title: `项目统计${row.Name ? ` - ${row.Name}` : ""}`,
      width: "90%",
      draggable: true,
      fullscreen: deviceDetection(),
      fullscreenIcon: true,
      closeOnClickModal: false,
      hideFooter: true,
      contentRenderer: () =>
        h(projectStatistics, {
          projectId: row.ID,
          projectName: row.Name
        })
    });
  }
  function openDialog(title = "新增", row?: FormItemProps) {
    addDialog({
      title: `${title}项目`,
      props: {
        formInline: {
          ...row,
          higherDeptOptions: []
        }
      },
      width: "40%",
      draggable: true,
      fullscreen: deviceDetection(),
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: () => h(editForm, { ref: formRef, formInline: null }),
      beforeSure: (done, { options }) => {
        const _FormRef = formRef.value.getRef();
        const curData = options.props.formInline as Projectinfo;
        function chores() {
          message(`您${title}了任务名称为${curData.Name}的这条数据`, {
            type: "success"
          });
          done(); // 关闭弹框
          onSearch(); // 刷新表格数据
        }

        console.log("curData", curData);
        // 表单规则校验通过
        if (title === "新增") {
          api.api.post_Project_ProjectUpdate(toRaw(curData)).then(() => {
            // 实际开发先调用修改接口，再进行下面操作
            chores();
          });
        } else {
          api.api.post_Project_ProjectUpdate(toRaw(curData)).then(() => {
            // 实际开发先调用修改接口，再进行下面操作
            chores();
          });
        }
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
    openRelAccount,
    openProjectStatistics,
    loading
  };
}
