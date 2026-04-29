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
import store from '@/store'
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
    const { APP_ENV } = store.getState().counter
    const onset = (index: number, item: any) => {
        const currentItem = form.getFieldValue(['inquiryCommodityDTOList', index])
        form.setFieldValue(
            ['inquiryCommodityDTOList', index],
            {
                ...item,
                key: currentItem.key,
                materialName: tabName == 'coded' ? item.skuName: undefined,
                model: tabName == 'coded' ? item.skuName : item.model,
                qty: currentItem.qty,
                ...currentItem.id ? { id: currentItem.id } : {},
                // 将 tipMsg 写入 form 数据，供 validator 读取
                ...(item.tipMsg !== undefined && { tipMsg: item.tipMsg })
            }
        )
        // 有 tipMsg 时，手动触发该字段的校验错误显示
        if (item.tipMsg) {
            form.validateFields([['inquiryCommodityDTOList', index, 'commodityProductionCode']])
        }
    }
    const handleImportItems = (data: any) => {
        const mapped = data.map((item: any) => ({
            ...item,
            commodityProductionCode: item.productionCode,
            materialItemId: item.consultMaterialItemId,
            materialName:  tabName == 'coded' ? item.skuName : item.materialName
        }))
        form.setFieldValue('inquiryCommodityDTOList', mapped)
        if (!oppoId) {
           data[0]?.projectId && setOppo(data[0].projectId)
        }
        setShowImportModal(false)
        // 批量触发所有有 tipMsg 的行的校验错误显示
        mapped.forEach((item: any, index: number) => {
            if (item.tipMsg) {
                form.validateFields([['inquiryCommodityDTOList', index, 'commodityProductionCode']])
            }
        })
    }

    // 情况1：显示错误提示，不关闭选择弹窗
    const handleReferItems_error = () => {
        modal.open({
            title: '操作失败',
            warningMsg: '操作失败，请检查！',
            description: '引用咨询单',
            content: '勾选咨询单的关联项目不一致，不可同时引用',
            footer: [{ btnText: '确定', type: 'primary', key: 'a', onClick: () => modal.close() }]
        })
    }

    // 情况2：显示确认弹窗，返回Promise让ChooseModal等待用户操作
    const handleReferItems_confirm = (data: any, func: any): Promise<any> => {
        return new Promise((resolve,reject) => {
            modal.open({
                title: '引用确认',
                warningMsg: '将覆盖已引用咨询单，请确认，是否继续？',
                description: '引用技术',
                content: '当前选择咨询单与已引用咨询单关联项目不一致，',
                footer: [
                    { btnText: '取消', key: 'a1', onClick: () => { modal.close(); reject() } },
                    {
                        btnText: '覆盖', 
                        type: 'primary', 
                        key: 'a', 
                        onClick: () => {
                            onCover(data.map((item: any) => ({
                                ...item,
                                consultCode: item.code,
                                commodityProductionCode: item.commodityCode,
                                materialType: item.consultType,
                                consultItemCode: item.itemCode,
                                commodityCode: item.commodityTopCode,
                                model:tabName == 'coded' ? item.materialName : undefined,
                                "consultItemId": item.itemId,
                                "consultMaterialItemId": item.materialItemId,
                                sourceType: tabName == 'coded' ? 6 : 8
                            })), func)
                            setShowReferModal(false)
                            modal.close()
                            resolve([])
                        } 
                    }
                ]
            })
        })
    }

    // 情况3：正常添加，返回Promise
    const handleReferItems_success = (data: any, func: any): Promise<any> => {
        addReferItems(data.map(({ code, ...item }: Record<string, string>) => ({
            ...item,
            consultCode: item.code,
            commodityProductionCode: item.commodityCode,
            materialType: item.consultType,
            consultItemCode: item.itemCode,
            commodityCode: item.commodityTopCode,
            model:tabName == 'coded' ? item.materialName : undefined,
            "consultItemId": item.itemId,
            "consultMaterialItemId": item.materialItemId,
            sourceType: tabName == 'coded' ? 6 : 8
        })), func)
        
        setShowReferModal(false)
        return Promise.resolve()
    }

    // 统一入口：根据条件调用不同的处理函数
    const handleReferItems = (data: any, func: any): Promise<any> => {
        const fieldsData = form.getFieldValue(['inquiryCommodityDTOList'])
        
        // 情况1：项目ID不一致，显示错误弹窗
        if (!oppoId && Array.from(new Set(data.map((o: any) => o.opptyProjectId))).length > 1) {
            handleReferItems_error()
            return Promise.reject()  // 返回Promise但不关闭选择弹窗
        }
        
        // 情况2：需要覆盖确认，显示确认弹窗
        const referencedItems = fieldsData?.filter((o: any) => o.sourceType > 5) ?? []
        if (
            referencedItems.length > 0 &&
            (referencedItems[0].opptyProjectId ?? referencedItems[0].projectId) !== data[0].opptyProjectId
        ) {
            return handleReferItems_confirm(data, func)
        }
        
        // 情况3：正常添加
        return handleReferItems_success(data, func)
    }

    const addReferItems = (items: any[], func: Function) => {
        // 记录添加前的列表长度，用于计算新项的索引
        const prevLength = (form.getFieldValue('inquiryCommodityDTOList') || []).length
        items.map(i => func({ ...omit(i, ['id']) }))
        if (!oppoId) {
            setOppo(items[0].opptyProjectId)
        }
        modal.close()
        // 对有 tipMsg 的新增行触发 commodityProductionCode 字段校验，显示报错信息
        setTimeout(() => {
            form.validateFields()
            // items.forEach((item: any, i: number) => {
            //     if (item.tipMsg) {
            //         form.validateFields([['inquiryCommodityDTOList', prevLength + i, 'commodityProductionCode']])
            //             .catch(() => {}) // 校验失败是预期的，仅用于触发错误显示
            //     }
            // })
        }, 0)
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
                                        {/* 260429 产品说生产环境 有编码物料询价和无编码物料询价的新增&编辑都需要屏蔽【添加】按钮 */}
                                        {
                                            APP_ENV !== 'prod' && <Button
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
                                        }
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
                            <ChooseModal
                                visible={showReferModal}
                                title='引用咨询单'
                                type='checkbox'
                                searchObj={{
                                    opptyProjectId: oppoId,
                                    commodityCodeEmpty: tabName == 'coded'? false: true
                                }}
                                keyName='materialItemId'
                                disabledIds={fieldsData?.filter(i => i.sourceType > 2).map(o => o.materialItemId?.toString())}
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
                        ...oppoId ? { extraPostObject: { projectId: oppoId } }:{},
                        max: 1,
                        importFile: typeApis.uploadCreateMaterialImportFile
                    }}
                    warnMsg='注意：导入后，将对【询价商品】列表进行覆盖'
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