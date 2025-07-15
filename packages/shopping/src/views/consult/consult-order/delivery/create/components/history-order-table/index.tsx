import { Button, Form, message, Table } from '@shared/deps/antd'
import { FC, useMemo, useState } from '@shared/deps/react'
import ChooseModal from '@/components/choose-modal'
import { historyOrderColumns, historyOrderTableColumns } from './config'
import { getConsultHistoryList } from '@/api/consult/order-fob'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import Template from '@/components/template'
import { PlusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import CheckDrawer from '../../../order-delivery/components/check-drawer'
import { IConsultFobListItem } from '@/interface/consult-order'
interface IProps {
	onChange?: any
	value?: any[]
	opptyKey?: string
	dict?: any
	isCheck?: boolean
}

const HistoryOrderTable: FC<IProps> = ({ opptyKey = 'opptyProjectId', dict, onChange, value, isCheck = false }) => {
	const [modalVisible, setModalVisible] = useState(false)

	const [checkState, setCheckState] = useSetState<{
		open: boolean
		data: Pick<IConsultFobListItem, 'id' | 'consultType'> | undefined
	}>({
		open: false,
		data: undefined
	})

	const form = Form.useFormInstance()
	const handleSubmit = useMemoizedFn(records => {
		const newValue = [...records, ...(value ?? [])]
		onChange(newValue)
	})

	const handleOpenModal = useMemoizedFn(() => {
		const projectId = form.getFieldValue(opptyKey)
		if (!projectId) {
			message.error('请先选择项目再进行该操作')
			return
		}
		setModalVisible(true)
	})

	const disabledIds = useMemo(() => {
		return value?.map((i: any) => i.id.toString()) ?? []
	}, [value])

	const handleRemoveItem = useMemoizedFn(record => {
		const newValues = value?.filter(i => i.id !== record.id)
		onChange(newValues)
	})

    const handleOpenCheckDrawer = useMemoizedFn(record => {
        setCheckState({
            open: true,
            data: record
        })
    })

	return (
		<>
			<Template open={!isCheck}>
				<div className="mb-16">
					<Button
						style={{
							paddingLeft: 0
						}}
						type="link"
						onClick={handleOpenModal}
					>
						<PlusOutlined /> 添加历史咨询单
					</Button>
				</div>
			</Template>

			<Table
				dataSource={value}
				pagination={false}
				columns={historyOrderColumns({
					dict,
					removeItem: handleRemoveItem,
					isCheck,
                    onOpenCheckDrawer: handleOpenCheckDrawer
				})}
			/>
			<ChooseModal
				searchObj={{
					status: [90]
				}}
				type="checkbox"
				title="选择咨询单"
				keyName="id"
				visible={modalVisible}
				onSubmit={handleSubmit}
				onClose={() => {
					setModalVisible(false)
				}}
				disabledIds={disabledIds}
				getList={() => {
					return getConsultHistoryList({
						opptyProjectId: form.getFieldValue(opptyKey)
					})
				}}
				columns={historyOrderTableColumns(dict, handleOpenCheckDrawer)}
			/>
			{/* 咨询单详情弹窗 */}
			<CheckDrawer
				onClose={() =>
					setCheckState({
						open: false,
						data: undefined
					})
				}
				data={checkState.data}
				open={checkState.open}
			/>
		</>
	)
}

export default HistoryOrderTable
