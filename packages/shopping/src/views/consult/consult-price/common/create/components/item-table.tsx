import { Button, Form, Input, Select, Space, Table, Typography } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { chooseConsultList, createConsultColumn, referConsultColumn } from '../config'
import ChooseModal from '@/components/choose-modal'
import { useEffect, useState } from '@shared/deps/react'
import { InquiryCommodityItem } from '@/interface/price-consult'
import { checkRepeat, getCategoryTree } from '@/api/consult/price'
import NonStandModal from './non-stand-modal'
import { getDictDetails } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
import ReferModal from './refer-modal'
import { useSetState } from '@shared/deps/ahooks'
import { omit } from '@shared/deps/lodash'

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
	setOppo
}: {
	form: any
	channelId: number
	consultType?: number
	oppoId?: number
	setOppo: Function
}) => {
	const [showModal, setShowModal] = useState<boolean>(false)
	const [nonModal, setNonModal] = useState<any>()
    const [treeOptions, setTreeOptions] = useState<any>()
    const [tabs, setTabs] = useSetState<{
		expandedRowKeys: number[]
	}>({ expandedRowKeys: [] })
	const onset = (index: number, item: any) => {
		const currentItem = form.getFieldValue(['inquiryCommodityDTOList', index])
		form.setFieldValue(['inquiryCommodityDTOList', index], { ...item, key: currentItem.key,qty: currentItem.qty ,...currentItem.id? {id: currentItem.id}: {} })
	}
	const close = () => {
		setShowModal(false)
	}
	const open = () => {
		setShowModal(true)
	}

	const expandedRowRender = (record: Item) => {
		const columns: any = [
			{ title: '类型', dataIndex: 'type', render: (_: number) => dict['consult_adjustment_type'][_ || 3] },
			{ title: '生产用编码', dataIndex: 'commodityProductionCode', render: (_: string) => _ || '--' },
			{
				title: '型号/名称',
				dataIndex: 'modelOrName',
				render: (_: string) => _ || '--'
			},
			{ title: '商品编码(顶层码)', dataIndex: 'commodityCode', render: (_: string) => _ || '--' },
			{ title: '单位', dataIndex: 'unit', render: (_: string) => _ || '--' },
			{
				title: '数量',
				dataIndex: 'qty'
			}
		]
		return <Table rowKey={'id'} columns={columns} dataSource={record.materialDetailList || []} pagination={false} />
	}

	// 点击非标点
	const nonStandFn = (index: number, id: number, list: any) => {
		setNonModal({
			open: true,
			index: index,
			id: id,
			list: list
		})
	}
	// 保存非标点选项
	const handleNonItem = (list: any) => {
		const ite = form.getFieldValue('inquiryCommodityDTOList')
		form.setFieldValue(['inquiryCommodityDTOList', nonModal.index], {
			...ite[nonModal.index],
			customItemList: list
		})
		setNonModal({
			open: false
		})
	}

	const getCateOptions = async () => {
		const res = await getCategoryTree()
		setTreeOptions(res.data)
	}

    const handleReferItems = (items: any[], func: Function) => {
        items.map(i => func({ ...omit(i, ['id'])}))
        if (!oppoId) {
            setOppo(items[0].opptyProjectId)
		}
		close()
	}
    const cover = (items: any[], func: Function) => {
        form.setFieldValue('inquiryCommodityDTOList', form.getFieldValue('inquiryCommodityDTOList').filter((o: Item) => o.sourceType < 3))
        handleReferItems(items, func)
	}
	useEffect(() => {
		getCateOptions()
	}, [])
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
										<Button type="primary" onClick={() => open()}>
											引用技术咨询单/货期咨询单
										</Button>
									</Space>
								)}
                                <Table
									rowKey={'key'}
									dataSource={fieldsData}
									columns={createConsultColumn({
										hasDel: consultType != 23,
										delFn: remove,
										nonStandFn: nonStandFn,
										form,
										treeOptions: treeOptions,
										onSetModel: onset,
										channelId: channelId,
										showModel: open,
										expandedRowKeys: tabs.expandedRowKeys,
										setTabs: setTabs
									})}
									pagination={false}
									rowClassName="editable-row"
									expandable={{
										expandedRowKeys: tabs.expandedRowKeys,
										showExpandColumn: false,
										expandedRowRender,
										rowExpandable: record => !!record.isCustomize
                                    }}
                                    scroll={{x: 1200}}
								/>
							</div>
							{/* <Form.Item shouldUpdate>
								{() => {
									return <pre>{JSON.stringify(form.getFieldsValue(), null, 2)}</pre>
								}}
							</Form.Item> */}
                            {showModal && <ReferModal
                                oppoId={oppoId}
                                visible={showModal}
                                dict={dict}
                                onClose={close}
                                onSubmit={(e: any) => handleReferItems(e, add)}
                                fieldsData={fieldsData}
                                disabledIds={fieldsData?.filter(i => i.sourceType > 2)}
                                onCover={(e: any) => cover(e, add)}
                            />}
							{nonModal?.open && (
								<NonStandModal
									open={nonModal.open}
									commodityId={nonModal.id}
									list={nonModal.list}
									handleSubmit={handleNonItem}
									handleCancel={() =>
										setNonModal({
											open: false
										})
									}
								/>
							)}
						</>
					)
				}}
			</Form.List>
		</>
	)
}
