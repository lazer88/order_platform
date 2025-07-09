import { DictHandler } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"
import { Form, Input, Select } from "@shared/deps/antd"
import { ColumnsType } from "@shared/deps/antd"
import { ProduceTaskColumns } from "../../produceTask/interface"
const dict = await DictHandler(
    'order_production_task_detail_production_type,commodity_production_info_prod_base_value',
    {
        structure: ObjectMapStructure
    }
)


const getColumns = () => {
    const columns: ColumnsType<ProduceTaskColumns> = [
        {
            width: 70,
            title: '序号',
            fixed: true,
            dataIndex: 'index',
            render: (value, record, index) => {
                return <>
                    <Form.Item name={[index, 'id']} noStyle>
                        <Input style={{ visibility: 'hidden', position: 'absolute' }}></Input>
                    </Form.Item>
                    {index + 1}
                </>
            }
        },
        {
            width: 150,
            title: '商品型号',
            dataIndex: 'commodityModel',
        },
        {
            width: 150,
            title: '商品编码',
            dataIndex: 'commodityCode',
        },
        {
            width: 120,
            title: '生产用编码',
            dataIndex: 'productionCode',
            render: v => v ? v : '--'
        },
        {
            width: 110,
            title: '生产数量',
            dataIndex: 'productionNum',
        },
        {
            width: 110,
            title: '生产类型',
            dataIndex: 'productionType',
            render: (value) => value ? dict?.order_production_task_detail_production_type?.[value] : '--'

        },
        {
            width: 150,
            title: <div>
                <span style={{ color: '#FF5F67' }}> * </span>生产基地
            </div>,
            dataIndex: 'productionBase',
            render: (value, record, index) => {
                return <Form.Item name={[index, 'productionBase']} rules={[{ required: true, message: '请选择' }]}>
                    <Select options={[...(index == 0 ? [] : [{ value: 'same', label: '同上' }]), ...(dict?.map?.commodity_production_info_prod_base_value ?? [])]} placeholder="请选择"></Select>
                </Form.Item>
            }
        },
    ]
    return columns
}
export { getColumns }