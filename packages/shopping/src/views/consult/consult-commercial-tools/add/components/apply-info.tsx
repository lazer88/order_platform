import { StoreState } from "@/store"
import { Descriptions } from "@shared/deps/antd"
import dayjs from "@shared/deps/dayjs"
import { useSelector } from "react-redux"

interface IDetailInfo {
    id?: string | number 
    code?: string
    itemCode?: string
    applicationPerson?: string
    applicationPersonPhone?: string
    applicationTime?: string
}

interface IProps {
    itemInfo: IDetailInfo
}

export default function Index(props: IProps) {
    const { user } = useSelector((store: StoreState) => store.counter)
    const labelStyle = {
        color: '#9D9D9D',
        justifyContent: 'right',
        width: 130,
        fontWeight: 'bold',
        marginBottom: 8
    }

    const itemDetail = [
        {
            name: '咨询单号',
            key: 'code',
            render: (item: IDetailInfo, value?: string | number ) => {
                return value ? value : '--'
            }
        },
        {
            name: '咨询子单号',
            key: 'itemCode',
            render: (item: IDetailInfo, value?: string | number ) => {
                return value ? value : '--'
            }
        },
        {
            name: '申请人',
            key: 'applicationPerson',
            render: (item: IDetailInfo, value?: string | number ) => {
                return item?.id ? value ?? '--' : user?.nickname
            }
        },
        {
            name: '申请人联系电话',
            key: 'applicationPersonPhone',
            render: (item: IDetailInfo, value?: string | number ) => {
                return item?.id ? value ?? '--' : user?.mobile
            }
        },
        {
            name: '申请时间',
            key: 'applicationTime',
            render: (item: IDetailInfo, value?: string | number ) => {
                return item?.id ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') ?? '--' : dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
            }
        },
        
    ]

    return (
        <div style={{ padding: '0 16px' }}>
            <Descriptions column={3} colon={false}>
                {
                    itemDetail?.map((item, index) => {
                        return <Descriptions.Item
                            styles={{ label: labelStyle }}
                            label={`${item.name}:`}
                        >
                            {item.render && item.render(props?.itemInfo, props?.itemInfo?.[item.key as keyof IDetailInfo])}
                        </Descriptions.Item>
                    })
                }
            </Descriptions>
        </div>
    )
}