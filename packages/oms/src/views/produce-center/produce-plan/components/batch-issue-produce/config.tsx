import { DictHandler } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"
import { Checkbox, DatePicker, Form, Input, Select } from "@shared/deps/antd"

import styles from './index.module.scss'
import { ProduceTaskColumns } from "../../produceTask/interface"
import { ColumnsType } from "@shared/deps/antd"
const dict = await DictHandler(
    'order_type,order_production_task_detail_production_type',
    {
        structure: ObjectMapStructure
    }
)


const getColumns = (planTimeChange: (value: any, index: number) => void, dittoChange: (value: any, index: number) => void) => {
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
            width: 110,
            title: '生产数量',
            dataIndex: 'productionNum',
        },
        {
            width: 110,
            title: '生产基地',
            dataIndex: 'productionBase',
        },
        {
            width: 150,
            title: <div>
                <span style={{ color: '#FF5F67' }}> * </span>生产文号
            </div>,
            dataIndex: 'productionFileCode',
            render: (value, record, index) => {
                return <Form.Item name={[index, 'productionFileCode']} rules={[{ required: true, message: '请输入生产文号' }]}>
                    <Input placeholder="请输入"></Input>
                </Form.Item>
            }
        },
        {
            width: 150,
            title: '生产用编码',
            dataIndex: 'productionCode',
            render: (value, record, index) => {
                return <Form.Item name={[index, 'productionCode']} >
                    <Input placeholder="请输入"></Input>
                </Form.Item>
            }
        },
        {
            width: 150,
            title: <div>
                <span style={{ color: '#FF5F67' }}> * </span>生产类型
            </div>,
            dataIndex: 'productionType',
            render: (value, record, index) => {
                return <Form.Item name={[index, 'productionType']} rules={[{ required: true, message: '请选择' }]} >
                    <Select disabled={Boolean(record?.productionType)} options={dict?.map?.order_production_task_detail_production_type ?? []} placeholder="请选择"></Select>
                </Form.Item>
            }
        },
        {
            width: 230,
            title: <div>
                <span style={{ color: '#FF5F67' }}> * </span>计划时间
            </div>,
            dataIndex: 'planTime',
            render: (value, record, index) => {

                return <div className={styles.planTime}>
                    <Form.Item name={[index, 'planTime']} rules={[{ required: record?.planTimeRequire, message: '请选择计划时间' }]}>
                        <DatePicker onChange={e => planTimeChange(e, index)} style={{ paddingRight: index == 0 ? '11px' : '45px', width: '100%' }}></DatePicker>
                    </Form.Item>
                    {
                        index == 0 ? '' : <Form.Item name={[index, 'ditto']} className={styles.ditto} >
                            <Checkbox.Group onChange={e => dittoChange(e, index)}>
                                <Checkbox value={1} >同上</Checkbox>
                            </Checkbox.Group>
                        </Form.Item>
                    }
                </div>
            }
        },
    ]
    return columns
}
export { getColumns }