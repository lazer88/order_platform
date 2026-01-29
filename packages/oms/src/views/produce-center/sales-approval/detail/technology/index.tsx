import TitleBar from '@/components/title-bar'
import { Table } from '@shared/deps/antd'
import Icon from '@ant-design/icons'
import React, { useEffect, useState } from '@shared/deps/react'
import { customizedColumns } from './config'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { getTabTechnicalInfo, orderProductionTaskDownFile } from '@/api/produce-center/sales-approval'
import { TechnologyInfo } from '../interface'
import styles from './index.module.scss'
import OverLine from '@/components/overLine'
import { downloadFileFromStream } from '@/utils/common'
type Props = {
    id: number
}
export default function index(props: Props) {
    let { id } = props
    const [technologyInfo, setTechnologyInfo] = useState<Partial<TechnologyInfo>>()

    useEffect(() => {
        id && getTechnologyInfo(id)
    }, [id])
    const getTechnologyInfo = useMemoizedFn(async (id: number) => {
        let res = await getTabTechnicalInfo(id)
        setTechnologyInfo(res.data)
    })
    const downFile = useMemoizedFn(async (file) => {
        let res = await orderProductionTaskDownFile(file.id)
        const { data, headers } = res

        downloadFileFromStream(data, file?.fileName)
    })
    const downImg = () => (<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 11.3335V13.3335C2 14.0699 2.59695 14.6668 3.33333 14.6668H12.6667C13.403 14.6668 14 14.0699 14 13.3335V11.3335" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M5.33334 8L8.00001 10.6667L10.6667 8" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M8 1.3335V10.6668" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>)


    return (
        <div>
            <div style={{ marginBottom: '55px' }}>
                <TitleBar label={'定制要求'}></TitleBar>
                {
                    !technologyInfo?.isUserCustomization ? <Table columns={customizedColumns} dataSource={technologyInfo?.customizedItemList ?? []}></Table>
                        : <div>
                            <span>详细描述：</span>
                            <span>{technologyInfo?.userCustomizationContent}</span>
                        </div>
                }
            </div>

            <TitleBar label={`附件(${technologyInfo?.fileList?.length ?? 0})`}></TitleBar>

            {
                technologyInfo?.fileList?.map(val => {
                    return <div className={styles.fileItem}>
                        <div className={styles.fileType}>
                            <div>{val.fileName?.split('.')[val.fileName?.split('.')?.length - 1]}</div>
                            <div className={styles.downImg} onClick={e => downFile(val)}> <Icon style={{ color: '#333', fontSize: '16px' }} component={downImg} /> </div>
                        </div>
                        <div style={{ fontSize: '12px', width: '100%' }}>
                            <OverLine overLine={2} >{val.fileName}</OverLine>
                        </div>
                    </div>
                })
            }

        </div>
    )
}
