import { REG_EXP } from '@/const'
import DictHandler, { ObjectMapStructure } from '@/utils/dict.handler'
import { DatePicker, Form, Input, InputNumber, Select } from '@shared/deps/antd'
import { RangePickerProps } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
type Props = {
    formKey: number
    orderType: number
    labelCol?: number
    isEdit?: boolean
    issuanceStatusDisable?: boolean
}
const dict = await DictHandler(
    'commodity_production_info_prod_base_value,',
    {
        structure: ObjectMapStructure
    }
)
export default function index(props: Props) {
    console.log(props);

    let { formKey, orderType, labelCol } = props
    const disabledDate: RangePickerProps['disabledDate'] = current => {
        // Can not select days before today and today
        console.log(dayjs().startOf('day').format(), current);

        return current && current < dayjs().startOf('day')
    }
    return (
        <div >
            <Form.Item labelCol={{ span: labelCol || 4 }} label='生产批次' name={[formKey, 'productionBatch']} rules={[{
                validator: async (_: any, value: string) => {
                    if (!/^[a-zA-Z0-9]+$/.test(value)) {
                        throw new Error('只能输入英文大小写字母及数字（整数）')
                    }
                }
            }, { required: true, message: '请输入生产批次' }]}>
                <Input placeholder='请输入' maxLength={20}></Input>
            </Form.Item>
            <Form.Item labelCol={{ span: labelCol || 4 }} label='生产数量' name={[formKey, 'productionNum']} rules={[{ required: true, message: '请输入生产数量' }]} >
                <InputNumber placeholder='请输入' min={1} max={9999999999}></InputNumber>
            </Form.Item>
            {
                orderType === 1 ? <Form.Item labelCol={{ span: labelCol || 4 }} label='生产类型' name={[formKey, 'productionType']} initialValue={1}>
                    <Select options={[{ value: 1, label: '生产' }, { value: 2, label: '库存返包' }]} placeholder='请选择'></Select>
                </Form.Item> : <></>
            }
            <Form.Item labelCol={{ span: labelCol || 4 }} label='订单等级' name={[formKey, 'orderLevel']} initialValue={2}>
                <Select options={[{ value: 1, label: 'A' }, { value: 2, label: 'B' }]} placeholder='请选择'></Select>
            </Form.Item>
            <Form.Item labelCol={{ span: labelCol || 4 }} label='生产基地' name={[formKey, 'productionBase']} >
                <Select disabled={props?.isEdit && props?.issuanceStatusDisable} options={dict?.map?.commodity_production_info_prod_base_value ?? []} placeholder='请选择'></Select>
            </Form.Item>
            <Form.Item labelCol={{ span: labelCol || 4 }} label='交货日期' name={[formKey, 'deliveryTime']} >
                <DatePicker disabledDate={disabledDate} />
            </Form.Item>
            <Form.Item labelCol={{ span: labelCol || 4 }} label='备注' name={[formKey, 'notes']} >
                <Input.TextArea placeholder='请输入' maxLength={30} />
            </Form.Item>
            <Form.Item noStyle name={[formKey, 'id']} >
                <Input style={{ visibility: 'hidden', position: 'absolute' }} />
            </Form.Item>
        </div>
    )
}
