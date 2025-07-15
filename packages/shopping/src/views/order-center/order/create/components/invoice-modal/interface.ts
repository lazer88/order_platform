import { Key } from '@shared/deps/react';
import { invoiceType } from "../../interface";
// import { invoiceType } from "../../config";

interface State {
    open: boolean;
    loading: boolean;
    dataSource: invoiceType[];
    total: number;
    pagination: {
        page: number;
        size: number;
    };
    selectedRowKeys: Key[];
    selectedRows:invoiceType[]
}
export type {State}
