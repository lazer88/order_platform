import { CN_BOOLEAN } from "@/const";
import { SchemaBase } from '@/components/form-render'
import dayjs from '@shared/deps/dayjs';
type Kets = {
    NOSTANDARD_ORDER: string
    STANDARD_ORDER: string,
    BATCH_SUBMIT: string,
    SUBMIT: string,
    BATCH_FULL_STOCK: string,
    FULL_STOCK: string,
    EDIT: string,
    DETAIL: string,
    ONE_MACHINE_SUBMIT: string,
}
const STANDARD_SALES_APPROVAL_PERMISSION: Partial<Kets> = {
    STANDARD_ORDER: '/produce-center/sales-approval/standard-order',
    BATCH_SUBMIT: '/produce-center/sales-approval/standard-order/batch-submit', // 批量提交
    SUBMIT: '/produce-center/sales-approval/standard-order/submit', // 提交
    BATCH_FULL_STOCK: '/produce-center/sales-approval/standard-order/batch-full-stock',// 批量库存充足
    FULL_STOCK: '/produce-center/sales-approval/standard-order/full-stock',// 库存充足
    EDIT: '/produce-center/sales-approval/standard-order/edit',// 修改
    DETAIL: '/produce-center/sales-approval/detail',
    ONE_MACHINE_SUBMIT: '/produce-center/sales-approval/standard-order/one-machine-submit',
}
const NO_STANDARD_SALES_APPROVAL_PERMISSION: Partial<Kets> = {
    NOSTANDARD_ORDER: '/produce-center/sales-approval/nostandard-order',
    BATCH_SUBMIT: '/produce-center/sales-approval/nostandard-order/batch-submit',
    BATCH_FULL_STOCK: '/produce-center/sales-approval/nostandard-order/batch-full-stock',// 批量库存充足
    FULL_STOCK: '/produce-center/sales-approval/nostandard-order/full-stock',// 库存充足
    SUBMIT: '/produce-center/sales-approval/nostandard-order/submit', // 提交
    EDIT: '/produce-center/sales-approval/nostandard-order/edit', // 修改
    DETAIL: '/produce-center/sales-approval/detail',
    ONE_MACHINE_SUBMIT: '/produce-center/sales-approval/nostandard-order/one-machine-submit',
}

const productionScheduleStatusColor: Record<string, string> = {
    138: '#503FA6', //待处理
    194: '#F3B617', // 待排产
    195: '#F3B617', // 部分排产
    196: '#45AF2E', // 已排产
    23: '#F03C3C', // 已驳回
    197: '#B0AEB9', // 无需生产
}

export { STANDARD_SALES_APPROVAL_PERMISSION, NO_STANDARD_SALES_APPROVAL_PERMISSION, productionScheduleStatusColor }