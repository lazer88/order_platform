import { Schema } from "@/components/form-render";
import OverLine from "@/components/overLine";
import { ColumnsType } from "@shared/deps/antd";
import dayjs from "@shared/deps/dayjs";

export const technologySearchSchema: Schema = {
    consultItemCode: {
        title: '咨询子单号',
        placeholder: '请输入单号',
        type: 'string',
        max: 255
    },
    categoryIdList: {
        title: '产品系列',
        // widget: 'cascader',
        type: 'array',
        placeholder: '请选择产品系列',
        widget: 'productRange',
        props: {
            allowClear: true,
            // options: []
        }
    },
}

export const technologyChooseColumn: ColumnsType<any> = [
    {
        title: '序号',
        dataIndex: 'index',
        render: (_, __, i) => i + 1,
        // width: 80,
        fixed: 'left'
    },
    {
        title: '咨询子单号',
        dataIndex: 'consultItemCode',
        width: 200,
        render: (text, record, index) => {
            return <div>{text ? text : '/'}</div>
        }

    },
    {
        title: '咨询单号',
        dataIndex: 'consultCode',
        width: 160,
        render: (text) => {
            return text ? text : '/'
        }
    },
    {
        title: '产品系列',
        dataIndex: 'categoryNameList',
        width: 200,
        render: (text, record) => {
            // 产品系列和产品型号，可能有多个，categoryNameList、modelList，数组为空取单个，单个都没有用横杠
            let endText = '/'
            if (text?.length > 0) {
                endText = text.join('，')
            } else {
                endText = record?.categoryName ? record?.categoryName : '/'
            }
            return <OverLine overLine={1} autoWidth>{endText}</OverLine>
        }
    },

    {
        title: '设备型号',
        dataIndex: 'modelList',
        width: 200,
        render: (text, record) => {
            // 产品系列和产品型号，可能有多个，categoryNameList、modelList，数组为空取单个，单个都没有用横杠
            let endText = '/'
            if (text?.length > 0) {
                endText = text.map((item: string | null) => {
                    if (item === null) {
                        item = '--'
                    }
                    return item
                }).join('，')
            } else {
                endText = record?.model ? record?.model : '--'
            }
            return <OverLine autoWidth>{endText}</OverLine>
        }
    },
    {
        title: '创建时间',
        dataIndex: 'createdTime',
        width: 180,
        render: (text) => {
            return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '/'
        }
    },
]

interface CascaderOption {
    id: number;
    name: string;
    level: number;
    parentId: number;
    disable: any;
    children: CascaderOption[] | null;
    key: number;
}

export const buildCascaderPath = (id: number, options: any): number[] | null => {
    const findPath = (id: number, options: CascaderOption[], currentPath: number[]): number[] | null => {
        for (const option of options) {
            if (option.id === id) {
                return [...currentPath, option.id];
            }
            if (option.children) {
                const result: number[] | null = findPath(id, option.children, [...currentPath, option.id]);
                if (result) {
                    return result;
                }
            }
        }
        return null;
    };

    const path = findPath(id, options, []);
    return path;
};