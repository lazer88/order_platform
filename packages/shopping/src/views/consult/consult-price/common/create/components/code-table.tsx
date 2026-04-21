import { Button, Form, Input, Select, Space, Table, Typography } from '@shared/deps/antd'
import { useEffect, useState } from '@shared/deps/react'
import { InquiryCommodityItem } from '@/interface/price-consult'
import UploadModal from '@/components/import-modal'
import OperationFactory from '../../../operationFactory'
import ChooseModal from '@/components/choose-modal'
import useConfirmModal from "@/hooks/use-confirm-modal"
import { omit } from '@shared/deps/lodash'
import { getReferList } from '@/api/consult/price/coded'
import { codeChooseReferColumns, codeChooseReferSchema } from '../../../config'
import { createCodeConsultColumn } from '../config'
interface Item extends InquiryCommodityItem {
    key: number
}

export default ({
    form,
    dict,
    consultType,
    oppoId,
    tabName,
    setOppo
}: {
        form: any
    dict:any
    channelId: number
    consultType?: number
        oppoId?: number
    setOppo: Function
    tabName: 'coded' | 'uncoded'
}) => {
    const typeApis = OperationFactory.getApis(tabName);
    const [modal, ModalDOM] = useConfirmModal()
    const MAX_LENGTH = tabName == 'coded'? 300: 50
    const [showImportModal, setShowImportModal] = useState<boolean>(false)
    const [showReferModal, setShowReferModal] = useState<boolean>(false)
    const onset = (index: number, item: any) => {
        const currentItem = form.getFieldValue(['inquiryCommodityDTOList', index])
        form.setFieldValue(['inquiryCommodityDTOList', index], { ...item, key: currentItem.key, model: tabName=='coded'? item.skuName:item.model, qty: currentItem.qty ,...currentItem.id? {id: currentItem.id}: {}})
    }
    const handleImportItems = (data: any) => {
        form.setFieldValue('inquiryCommodityDTOList', data.map((item: any) => ({ ...item, commodityProductionCode: item.productionCode, model: tabName == 'coded'?item.skuName:item.model })))
        setShowImportModal(false)
    }

    const handleReferItems = (data: any, func: any) => {
        const fieldsData = form.getFieldValue(['inquiryCommodityDTOList'])
        if (!oppoId && Array.from(new Set(data.map((o: any) => o.opptyProjectId))).length > 1) {
            modal.open({
                title: '操作失败',
                warningMsg: '操作失败，请检查！',
                description: '引用咨询单',
                content: '勾选咨询单的关联项目不一致，不可同时引用',
                footer: [{ btnText: '确定', type: 'primary', key: 'a', onClick: () => modal.close() }]
            })
        } else if (
            fieldsData?.filter((o: any) => o.sourceType > 5).length > 0 &&
            fieldsData?.filter((o: any) => o.sourceType > 5)?.[0].opptyProjectId !== data[0].opptyProjectId
        ) {
            modal.open({
                title: '引用确认',
                warningMsg: '将覆盖已引用咨询单，请确认，是否继续？',
                description: '引用技术',
                content: '当前选择咨询单与已引用咨询单关联项目不一致，',
                footer: [
                    { btnText: '取消', key: 'a1', onClick: () => modal.close() },
                    {
                        btnText: '覆盖', type: 'primary', key: 'a', onClick: () => onCover(data.map((item: any) => ({
                            ...item,
                            consultCode: item.code,
                            commodityProductionCode: item.productionCode,
                            model: item.materialName,
                            materialType: item.consultType,
                            consultItemCode: item.itemCode,
                            "consultItemId": item.itemId,
                            "consultMaterialItemId": item.materialItemId,
                            sourceType: tabName == 'coded' ? 6 : 8
                        })), func)
                    }
                ]
            })
        } else {
            addReferItems(data.map((item: any) => ({
                ...item,
                consultCode: item.code,
                commodityProductionCode: item.commodityCode,
                model: item.materialName,
                materialType: item.consultType,
                consultItemCode: item.itemCode,
                "consultItemId": item.itemId,
                "consultMaterialItemId": item.materialItemId,
                materialName: item.model,
                sourceType: tabName == 'coded' ? 6 : 8
            })), func)
            setShowReferModal(false)
        }

    }
    const addReferItems = (items: any[], func: Function) => {
        items.map(i => func({ ...omit(i, ['id']) }))
        if (!oppoId) {
            setOppo(items[0].opptyProjectId)
        }
        close()
    }
    const onCover = (items: any[], func: Function) => {
        form.setFieldValue('inquiryCommodityDTOList', form.getFieldValue('inquiryCommodityDTOList').filter((o: Item) => o.sourceType < 3))
        addReferItems(items, func)
        modal.close()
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
                                        <Button type="primary" onClick={() => setShowReferModal(true)}>引用咨询单</Button>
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
                            <ChooseModal
                                visible={showReferModal}
                                title='引用咨询单'
                                type='checkbox'
                                searchObj={{
                                    opptyProjectId: oppoId,
                                    commodityCodeEmpty: tabName == 'coded'? false: true
                                }}
                                // disabledIds={fieldsData?.filter(i => i.sourceType > 2).map(o => o.consultItemId)}
                                columns={codeChooseReferColumns(tabName)}
                                schemaList={codeChooseReferSchema(tabName)}
                                onSubmit={(e: any)=> handleReferItems(e, add)}
                                onClose={()=>setShowReferModal(false)}
                                getList={getReferList}
                            />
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
            {ModalDOM}
        </>
    )
}
