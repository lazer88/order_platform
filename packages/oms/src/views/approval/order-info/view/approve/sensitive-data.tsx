import { Space } from '@shared/deps/antd'
import { EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons'
import { useBoolean } from '@/hooks'
import { useState } from '@shared/deps/react'
import { getOrderInfoConsigneeDesensitizationInfo } from '@/api/order-management/order/approve'
import { DataType } from './deliver-table'

type props = {
    dataIndex: string
    record: DataType
}
export default function index(props: props) {
    const { dataIndex, record } = props
    const [show, setShow] = useBoolean(false)
    const [detailText, setDetailText] = useState('')

    const getNumberInfo = (record: DataType, dataIndex: string) => {
        const obj: { [key: string]: number } = {
            'consigneePhoneNumber': 1, // 1-手机号码，2-身份证号，3-车牌号，4-详细地址
            'idCardNumber': 2,
            'licensePlateNumber': 3,
            'detailedAddress': 4,
        }
        getOrderInfoConsigneeDesensitizationInfo({ id: record.id, queryType: obj[dataIndex], })
            .then((res: any) => {
                const { data } = res
                setShow.on()
                let detailText = data[dataIndex]
                setDetailText(detailText)
            })
            .finally(() => { })
    }
    return <>
        {show ?
            <Space onClick={() => setShow.off()}>
                {detailText}
                <EyeInvisibleOutlined />
            </Space>
            :
            <Space onClick={() => getNumberInfo(record, dataIndex)}>
                {record[dataIndex]}
                <EyeOutlined />
            </Space>
        }
    </>

}
