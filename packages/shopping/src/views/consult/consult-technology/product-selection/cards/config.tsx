import { Schema } from "@/components/form-render";
import { ColumnsType } from '@shared/deps/antd';
import { ISeriesTree } from "../interface";

type Columns = {
	id: number
}

type TabState = {
	loading: boolean
	data: Columns[]
	total: number
}

// 表格
const tabColumns: ColumnsType<Columns> = [
    {
        title: '序号',
        dataIndex: 'index',
        render: (_, __, i) => i +1,
        // fixed: 'left'
    },
    {
        title: '产品大类',
        dataIndex: 'productCategories',
        render: (text) => {
            return text
        }
    },
    {
        title: '产品小类',
        dataIndex: 'productSubcategories',
        render: (text) => {
            return text
        }
    },
    {
        title: '产品系列',
        dataIndex: 'productRange',
        render: (text) => {
            return text
        }
    },
]

const searchTreeById = (node: ISeriesTree, id: number | string) => {
    if (!node) return undefined; // 如果节点不存在，返回undefined
    if (node.id === id) return node; // 如果找到匹配的id，返回该节点
    // 否则，递归搜索子节点
    for (let i = 0; i < node?.children?.length; i++) {
        const found: any = searchTreeById(node.children[i], id);
        if (found) return found; // 如果在子节点中找到，返回该节点
    }
    // 如果没有找到，返回undefined
    return undefined;
}

export type { Columns, TabState }

export { tabColumns, searchTreeById }
