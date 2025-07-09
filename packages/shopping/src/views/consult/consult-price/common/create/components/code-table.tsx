import { Button, Form, Input, Select, Space, Table, Typography } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { chooseConsultList, createCodeConsultColumn, createConsultColumn, referConsultColumn } from '../config'
import ChooseModal from '@/components/choose-modal'
import { useEffect, useState } from '@shared/deps/react'
import { InquiryCommodityItem } from '@/interface/price-consult'
import { checkRepeat, getCategoryTree, getDeliveryList, getTechList, getDeliveryReplyList } from '@/api/consult/price'
import NonStandModal from './non-stand-modal'
import { getDictDetails } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
import ReferModal from './refer-modal'
import { useSetState } from '@shared/deps/ahooks'
import UploadModal from '@/components/import-modal'
import OperationFactory from '../../../operationFactory'

interface Item extends InquiryCommodityItem {
    key: number
}
const dict = await getDictDetails(
    'consult_order_price_status,consult_product_type,consult_order_delivery_status,consult_adjustment_type',
    false,
    ObjectMapStructure
)
export default ({
    form,
    channelId,
    consultType,
    oppoId,
    tabName
}: {
    form: any
    channelId: number
    consultType?: number
    oppoId?: number
    tabName: 'coded' | 'uncoded'
}) => {
    const typeApis = OperationFactory.getApis(tabName);
    const MAX_LENGTH = tabName == 'coded'? 300: 50
    const [showImportModal, setShowImportModal] = useState<boolean>(false)
    const onset = (index: number, item: any) => {
        const currentItem = form.getFieldValue(['inquiryCommodityDTOList', index])
        form.setFieldValue(['inquiryCommodityDTOList', index], { ...item, key: currentItem.key, model: tabName=='coded'? item.skuName:item.model, qty: currentItem.qty ,...currentItem.id? {id: currentItem.id}: {}})
    }
    const handleImportItems = (data: any) => {
        form.setFieldValue('inquiryCommodityDTOList', data.map((item: any) => ({ ...item, commodityProductionCode:item.productionCode, model: item.skuName })))
        setShowImportModal(false)
    }

    return (
        <>
            <Form.List name={'inquiryCommodityDTOList'}>
                {(fields, { add, remove }) => {
                    const fieldsData: Item[] = form.getFieldValue('inquiryCommodityDTOList')
                    return (
                        <>
                            <div>
                                {consultType == 23 ? (
                                    <></>
                                ) : (
                                    <Space style={{marginBottom: 16}}>
                                        <Button
                                            type="primary"
                                            disabled={form.getFieldValue('inquiryCommodityDTOList')?.length >= MAX_LENGTH}
                                            onClick={() => {
                                                add({
                                                    key: Math.random(),
                                                    isCustomize: undefined,
                                                    qty: 1
                                                })
                                            }}
                                        >
                                            添加商品
                                        </Button>
                                        <Button type="primary" onClick={() => setShowImportModal(true)}>
                                            导入
                                        </Button>
                                    </Space>
                                )}
                                <Table
                                    rowKey={'key'}
                                    dataSource={fieldsData}
                                    columns={createCodeConsultColumn({
                                        tabName,
                                        hasDel: consultType != 23,
                                        delFn: remove,
                                        form,
                                        onSetModel: onset
                                    })}
                                    scroll={{
                                        x: tabName == 'uncoded'? 2500: 1200
                                    }}
                                    pagination={false}
                                    rowClassName="editable-row"
                                />
                            </div>
                            {/* <Form.Item shouldUpdate>
                                {() => {
                                    return <pre>{JSON.stringify(form.getFieldsValue(), null, 2)}</pre>
                                }}
                            </Form.Item> */}
                        </>
                    )
                }}
            </Form.List>
            {showImportModal && (
                <UploadModal
                    visible={showImportModal}
                    title={'物料明细'}
                    hasTip={true}
                    template={{
                        api: typeApis.getCreateTemplateFileTemplate,
                        name: `价格咨询-${tabName == 'coded'?'有':'无'}编码物料询价-物料明细-导入模板`
                    }}
                    maxSize={MAX_LENGTH}
                    columns={[]}
                    uploadConfig={{
                        accept: '.xlsx',
                        postName: 'file',
                        max: 1,
                        importFile: typeApis.uploadCreateMaterialImportFile
                    }}
                    handleFile={typeApis.getCreateMaterialImportSuccessData}
                    getSuccessData={data => handleImportItems(data)}
                    downloadFailedFile={typeApis.getCreateMaterialFailData}
                    onClose={() => setShowImportModal(false)}
                />
            )}
        </>
    )
}
