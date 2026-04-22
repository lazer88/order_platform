import TitleBar from "@/components/title-bar"
import { detailConfigType } from "../../components/interface"
import { Descriptions } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { showStringByLength } from "@/utils/common"

const detailsInfo = [
    { name: '创建人', value: 'createdByName', type: 1, len: 5 },
    { name: '申请方', value: 'applicantName', type: 2, len: 12 },
    { name: '受理方', value: 'receiverCompanyName', type: 2, len: 12 },
    { name: '所属人', value: 'ownerName', type: 1, len: 5 },
    { name: '创建时间', value: 'createdTime', type: 4 },
    { name: '申请时间', value: 'applicationTime', type: 4 },
    { name: '产品线', value: 'productLineValues', type: 3 }
]


const advanceConfig = [
    {
        title: '提前发货申请',
        top: 64,
        list: [
            {
                label: '申请人',
                key: 'applicantName',
                render: (record: { applicantName: string }) => showStringByLength(record.applicantName, 5)
            },
            {
                label: '申请时间',
                key: 'applicationTime',
                render: (record: { applicationTime: number }) => record?.applicationTime ? dayjs(record?.applicationTime).format('YYYY-MM-DD HH:mm:ss') : ''

            },
            {
                label: '预计发货时间',
                key: 'estimateDeliveryTime',
                render: (record: { estimateDeliveryTime: number }) => record?.estimateDeliveryTime ? dayjs(record?.estimateDeliveryTime).format('YYYY-MM-DD') : ''
            },
            {
                label: '申请原因',
                key: 'applicationReason',
                span: 3
            },
        ]
    }
]

const getDetailConfig = (deta: Record<string, string>, list: detailConfigType[]) => {
    return list?.map((i: detailConfigType, index: number) => {
        const detailTitle = <div key={index} style={{ marginTop: i.top ?? 0 }}>
            {
                i.title
                    ? <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>{i.title}</span>} />
                    : null
            }
            <Descriptions column={3} colon>
                {i.list.map((e, eIndex: number) => {
                    return !e.hidden ? <Descriptions.Item
                        key={eIndex}
                        className={!e.noColon ? 'priceApply_DescriptionsItem_after' : ''}
                        styles={{
                            label: {
                                justifyContent: 'right',
                                width: 160,
                                alignItems: 'center',
                                color: e.getTitColor ? '#333333' : '#9D9D9D',
                                fontWeight: e.getTitColor ? '' : '600',
                            }
                        }}
                        span={e.span ? e.span : 1}
                        label={<>{e.label}</>}
                    >
                        <span style={{ alignItems: 'center', width: '100%', display: 'inline-flex' }}>{e.render ? e.render(deta) : deta[e.key] || '/'}</span>
                    </Descriptions.Item> : null
                })}
            </Descriptions>
        </div>
        return detailTitle
    })
}


export { detailsInfo, advanceConfig, getDetailConfig, }