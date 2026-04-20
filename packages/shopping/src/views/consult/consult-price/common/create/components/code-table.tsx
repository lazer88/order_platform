import { Button, Form, Input, Select, Space, Table, Typography } from '@shared/deps/antd'
import { chooseConsultList, createCodeConsultColumn, createConsultColumn, referConsultColumn } from '../config'
import { useEffect, useState } from '@shared/deps/react'
import { InquiryCommodityItem } from '@/interface/price-consult'
import UploadModal from '@/components/import-modal'
import OperationFactory from '../../../operationFactory'
import ChooseModal from '@/components/choose-modal'

interface Item extends InquiryCommodityItem {
    key: number
}

export default ({
    form,
    dict,
    consultType,
    oppoId,
    tabName
}: {
        form: any
    dict:any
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
        form.setFieldValue('inquiryCommodityDTOList', data.map((item: any) => ({ ...item, commodityProductionCode: item.productionCode, model: tabName == 'coded'?item.skuName:item.model })))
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
                                        <Button>引用咨询单</Button>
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
                                        onSetModel: onset,
                                        dict
                                    })}
                                    scroll={{
                                        x: tabName == 'uncoded'? 2500: 1400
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
            <ChooseModal
                visible={false}
                title='引用咨询单'
                type='checkbox'
                columns={[{
                    title: '咨询类型'
                }]}
                onSubmit={()=> {} }
                onClose={ ()=>{}}
                getList={()=>{} }
            />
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
