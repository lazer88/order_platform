import { ColumnsType } from "@shared/deps/antd";
import { CustomizedColumns } from "./interface";

const customizedColumns: ColumnsType<CustomizedColumns> = [
    {
        width: 70,
        title: '序号',
        dataIndex: 'index',
        render: (value, record, index) => {
            return index + 1
        }
    },
    {
        title: '非标点',
        dataIndex: 'name'
    },
    {
        title: '非标点说明',
        dataIndex: 'instruction'
    },
    {
        title: '详细描述',
        dataIndex: 'detail'
    },
]
export { customizedColumns }