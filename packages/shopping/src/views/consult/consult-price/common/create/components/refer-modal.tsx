import HeaderForm from "@/components/header-form"
import { Button, Modal, Space, Table } from '@shared/deps/antd'
import { chooseConsultList, referConsultColumn } from "../config"
import { useDebounceFn, useResetState, useSafeState } from '@shared/deps/ahooks'
import { useEffect, useState, memo } from '@shared/deps/react'
import { getDeliveryList, getDeliveryReplyList, getTechList } from "@/api/consult/price"
import { omit } from '@shared/deps/lodash'
import useConfirmModal from "@/hooks/use-comfirm-modal"
import modules from '@/components/choose-modal/choose.module.scss'

interface detailItem {
	adjustmentType: number
	code: string
	consultId: number
	consultType: number
	id: number
	qty: number
}
interface column {
	applicationModel: string
	applicationModelCommodityId?: number
	categoryId?: number
	categoryPathName?: string
	code?: string
	consultTechnologyId?: number
	consultOrderDeliveryId?: number
	consultType: number
	commodityId?: number
	id?: number
	opptyProjectId?: number
	productType: number
	referenceModel?: string
	referenceModelCommodityId?: number
	referenceModelMaterialCode?: string
	status?: number
	unit: string
}
const ReferModal = ({
	visible,
	oppoId,
	onSubmit,
	onClose,
	dict,
	disabledIds,
	fieldsData,
	onCover
}: {
	visible: boolean
	oppoId?: number
	dict?: any
	disabledIds?: any[]
	onSubmit: Function
	onClose: Function
	fieldsData: any[]
	onCover: Function
}) => {
	const [params, setParams, resetState] = useResetState<any>({
		page: 1,
		size: 10,
		type1: '1',
		status: 90,
		opptyProjectId: oppoId
	})
	const [modal, ModalDOM] = useConfirmModal()

	const [loading, setLoading] = useState(false)
	const [selectedRows, setSelectedRows] = useState<column[]>([])
	const [tableData, setTableData] = useSafeState({
		data: [],
		total: 0
	})
	useEffect(() => {
		if (visible) {
            resetState()
            init()
			setSelectedRows([])
		}
	}, [visible])

	useEffect(() => {
		visible && init()
		console.log(fieldsData)
	}, [params, oppoId])
	
	const init = async () => {
		setLoading(true)
		// 默认技术咨询
		let res
		if (params.type1 != '2') {
			res = await getTechList({
				...omit(params, ['type1', 'codeLike', 'referenceModelLike', 'applicationModelLike', 'consultTypeList']),
				consultType: 1,
				technologyCodeAllLike: params.codeLike,
				referenceModelAllLike: params.referenceModelLike,
				applicationModelAllLike: params.applicationModelLike
			})
		} else {
			res = await getDeliveryList({
				...omit(params, ['type1']),
				consultTypeList: [3, 4]
			})
		}
		const { code, data } = res

		if (code === '00000' && data) {
			setTableData({
				data: data.records || data,
				total: data.total || data?.length
			})
		}
		setLoading(false)
	}

	const { run: submit } = useDebounceFn(
		async () => {
			if (!oppoId && Array.from(new Set(selectedRows.map((o: any) => o.opptyProjectId))).length > 1) {
				modal.open({
					title: '操作失败',
					warningMsg: '操作失败，请检查！',
					description: '引用技术咨询单/货期咨询单',
					content: '勾选咨询单的关联项目不一致，不可同时引用',
					footer: [{ btnText: '确定', type: 'primary', key: 'a', onClick: () => modal.close() }]
				})
			}  else {
				// 非标准品需要请求核价数据
				const idList = selectedRows.map(i => ({
					id: i.consultOrderDeliveryId || i.consultTechnologyId,
					consultType: i.consultType
				}))
				const res: { data: detailItem[] } | false =
					idList.length > 0 && (await getDeliveryReplyList({ replyPricingDTOList: idList }))
				const list = selectedRows.map(i => {
					// 过滤出核价数据
					const items = res
						? res.data
								?.filter(
									o => o.consultId == i.consultOrderDeliveryId || o.consultId == i.consultTechnologyId
								)
								.map(i => ({ ...i, commodityProductionCode: i.code }))
						: []

					return {
						referenceModelCommodityId: i.referenceModelCommodityId,
						referenceModel: i.referenceModel,
						referenceModelMaterialCode: i.referenceModelMaterialCode,
						applicationModel: i.applicationModel,
						applicationModelCommodityId: i.applicationModelCommodityId,
						model: i.applicationModel,
						categoryId: i.categoryId,
						categoryPathName: i.categoryPathName,
						commodityId: i.commodityId,
						commodityCode: i.productType > 1 ? '' : i.referenceModelMaterialCode?.split('/')[0],
						commodityProductionCode: i.productType > 1 ? '' : i.referenceModelMaterialCode?.split('/')[1],
						isCustomize: 1,
						isCustomizable: false,
						sourceType: i.consultType > 2 ? 4 : 3,
						qty: 1,
						productType: i.productType,
						consultId: i.consultOrderDeliveryId || i.consultTechnologyId,
						consultCode: i.code,
						opptyProjectId: i.opptyProjectId,
						materialDetailList: items,
						key: Math.random()
					}
                })
                if (
					fieldsData?.filter(o => o.sourceType > 2).length > 0 &&
					fieldsData?.filter(o => o.sourceType > 2)?.[0].opptyProjectId !== selectedRows[0].opptyProjectId
				) {
					modal.open({
						title: '引用确认',
						warningMsg: '将覆盖已引用咨询单，请确认，是否继续？',
						description: '引用技术咨询单/货期咨询单',
						content: '当前选择咨询单与已引用咨询单关联项目不一致，',
						footer: [
							{ btnText: '取消', key: 'a1', onClick: () => modal.close() },
							{ btnText: '覆盖', type: 'primary', key: 'a', onClick: () => onCover(list) }
						]
					})
				} else {
					onSubmit(list)
				}
			}
		},
		{
			trailing: true,
			wait: 500
		}
	)
	const rowSelection = {
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			setSelectedRows(selectedRows)
		},
		getCheckboxProps: (record: any) => {
			return {
				disabled:
					disabledIds &&
					disabledIds.findIndex(i =>
						i.sourceType == 3
							? i.consultId == record['consultTechnologyId']
							: i.consultId == record['consultOrderDeliveryId']
					) > -1
			}
		}
	}
	const pageChangeHandler = (page: number, pageSize: number) => {
		setParams((prev: any) => ({ ...prev, page: page, size: pageSize }))
	}
	const sizeChangeHandle = (page: number, pageSize: number) => {
		setParams((prev: any) => ({ ...prev, page: page, size: pageSize }))
	}
	return (
		<Modal
			className={modules['choose-table']}
			title="引用技术咨询单/货期咨询单"
			open={visible}
			width="1200"
			onCancel={() => onClose()}
			onOk={submit}
			destroyOnHidden={true}
			footer={[
				<div key="selected" className={modules['footer-select-text']}>
					已选择 <span>{selectedRows.length} </span>项
				</div>,
				<Space key="btns">
					<Button onClick={() => onClose()}>取消</Button>
					<Button type="primary" disabled={selectedRows.length == 0} onClick={() => submit()}>
						确定
					</Button>
				</Space>
			]}
		>
			<HeaderForm
				schema={chooseConsultList}
				submit={(e: any) => {
					setParams((prev: any) => ({
						...prev,
						...e
					}))
				}}
				showReset={true}
				reset={() => resetState()}
			></HeaderForm>

			<Table
				rowSelection={rowSelection}
				columns={referConsultColumn({ dict })}
				dataSource={tableData.data}
				rowKey={record => record['consultTechnologyId'] || record['consultOrderDeliveryId']}
				loading={loading}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: params.size,
					current: params.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onShowSizeChange: sizeChangeHandle,
					onChange: pageChangeHandler
				}}
			></Table>
			{ModalDOM}
		</Modal>
	)
}

export default memo(ReferModal)