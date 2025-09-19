import { downLoadFileById, getProductionTaskDetailById } from '@/api/produce-center/produce-plan'
import TitleBar from '@/components/title-bar'
import { DictHandler, downloadFileFromStream } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { FormDatas, FormDatasColumns } from '@/views/order-management/delivery/components/order-info/approve/const'
import { useMemoizedFn } from '@shared/deps/ahooks'
import React, { useEffect, useState } from '@shared/deps/react'
import { DetailInfo } from './interface'
import FileShow from '@/components/file-show'
type Props = {
    id: number
}
const dict = await DictHandler(
    'commodity_attribute,order_production_task_detail_designated_base,commodity_machine_type,order_production_task_detail_production_type',
    {
        structure: ObjectMapStructure
    }
)
export default function index(props: Props) {
    const [detailInfo, setDetailInfo] = useState<Partial<DetailInfo>>()
    let { id } = props
    useEffect(() => {
        console.log('触发几次');

        if (id) {
            getDetailInfo(id)
        }
    }, [id])
    console.log(detailInfo);
    const getDetailInfo = useMemoizedFn(async (id: number) => {
        let res = await getProductionTaskDetailById(id)
        // res.data.longTermDevCycle = 44
        // res.data.graphicAndTextDevCycle = 44
        // res.data.longTermProcurementCycle = 44
        // res.data.isBigMachineGroup = 1
        // res.data.compressorProcurementCycle = 44
        // res.data.shellProcurementCycle = 44
        // res.data.inverterProcurementCycle = 44
        // res.data.isCompressorStock = 0
        // console.log('gaogsgsadgsadg', res.data);
        setDetailInfo(res.data)
    })
    const productColumns = () => {
        const invoiceColumns: FormDatasColumns = [
            { value: 'commodityModel', label: '商品型号：', span: 8 },
            { value: 'commodityCode', label: '商品编码：', span: 8 },
            { value: 'productionCode', label: '生产用编码：', span: 8, render: val => val ? val : '--' },
            { value: 'categoryBig', label: '产品大类：', span: 8 },
            { value: 'series', label: '产品系列：', span: 8 },
            { value: 'machineType', label: '单机/整机：', span: 8, render: val => val ? dict?.commodity_machine_type?.[val] : '--' },
            { value: 'attribute', label: '是否标品：', span: 8, render: val => val ? dict?.commodity_attribute?.[val] : '--' },
            { value: 'isCustomize', label: '是否定制：', span: 8, render: value => value === 1 ? '定制' : value === 0 ? '非定制' : null },
            { value: 'deliveryPeriod', label: '供货周期：', span: 8 },
            { value: 'specialInquiryNumber', label: '咨询单号：', span: 8 },
            { value: 'note', label: '商品备注：', span: 8 },
        ]
        return invoiceColumns
    }
    const producePlanColumns = () => {
        const invoiceColumns: FormDatasColumns = [
            { value: 'designatedBase', label: '指定基地：', span: 8, render: val => val ? dict?.order_production_task_detail_designated_base?.[val] : '--' },
            { value: 'productionType', label: '生产类型：', span: 8, render: val => val ? dict?.order_production_task_detail_production_type?.[val] : '--' },
            { value: 'notes', label: '备注：', span: 8 },
        ]
        return invoiceColumns
    }
    const produceInfoColunms = () => {
        const invoiceColumns: FormDatasColumns = [
            { value: 'productionFileCode', label: '生产文号：', span: 8, render: value => <span style={{ color: '#503FA6' }}>{value ? value : '--'}</span> },
        ]
        return invoiceColumns
    }
    const maintenanceColumns = () => {
        const columns: FormDatasColumns = [
            {
                value: 'noticeFile', label: '返包通知：', span: 8, render: value => {
                    return value ? <FileShow file={[{ ...value, name: value?.fileName ?? '' }]} onClick={downFileById}></FileShow> : '--'
                }
            },
        ]
        return columns
    }
    const downFileById = async (file: any) => {
        console.log('下载', file);
        // return
        let res: any = await downLoadFileById({ id, fileId: file.id })
        console.log(res);
        downloadFileFromStream(
            res.data,
            res.headers['Content-disposition']
                ? decodeURIComponent(res.headers['Content-disposition'].split('=')[1])
                : file?.name
        )
    }
    return (
        <div>
            <div style={{ marginBottom: '40px' }}>
                <TitleBar label='商品信息'></TitleBar>
                <FormDatas columns={productColumns()} datas={detailInfo} />
            </div>

            <div style={{ marginBottom: '40px' }}>
                <TitleBar label='排产信息'></TitleBar>
                <FormDatas columns={producePlanColumns()} datas={detailInfo} />
            </div>

            <div style={{ marginBottom: '40px' }}>
                <TitleBar label='生产信息'></TitleBar>
                <FormDatas columns={produceInfoColunms()} datas={detailInfo} />
            </div>
            <TitleBar label='返包通知单'></TitleBar>
            <FormDatas columns={maintenanceColumns()} datas={detailInfo} />
        </div>
    )
}
