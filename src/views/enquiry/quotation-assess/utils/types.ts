// 虽然字段很少 但是抽离出来 后续有扩展字段需求就很方便了

import type { QuotationAssessDTO, QuotationAssessUpdateParam } from "@/api";

interface FormProps {
  formInline: Partial<QuotationAssessUpdateParam>;
  input: Partial<QuotationAssessDTO>;
}

export type { QuotationAssessDTO, FormProps, QuotationAssessUpdateParam };
