import { useEffect, useMemo, useState } from '@shared/deps/react'
import HeaderForm from '@/components/header-form'
import { useResetState, useMount, useUnmount } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import { Table, Modal, Button, Space, Badge } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import { getDictInfo, showStringByLength } from '@/utils/common'
import { getNonStandardList } from '@/api/commodity/non-standard'

type IProps = {
	id: number
	visible: boolean
	chosenList: number[]
	onOk: (e: Item) => void
	onCancel: () => void
}
interface Param {
	instructionAllLike?: string
	nameAllLike?: string
	nonstandardPointId: number
}
interface Item {
	deliveryPeriod?: number
	id: number
	instruction: string
	name: string
	note?: string
}

const ChooseTable: React.FC<IProps> = props => {
	const [state, setState, resetState] = useResetState<Param>({
		nameAllLike: '',
		instructionAllLike: '',
		nonstandardPointId: props.id
	})
	const [showLoading, loading] = useBoolean()
	const [list, setList] = useState([])
	const getPage = async () => {
		loading.on()
		const res = await getNonStandardList(state)

		setList(res.data)
		setSelectedRowKeys([])
		setSelectData([])
		loading.off()
	}
	const [selectData, setSelectData] = useState<Item[]>([])
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

	const columns: ColumnsType<Item> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 60,
			align: 'center',
			render: (text: string, record: any, index: number) => {
				return index + 1
			}
		},
		{
			title: '非标点',
			dataIndex: 'name',
			key: 'name',
			width: 220,
		},
		{
			title: '非标点说明',
			dataIndex: 'instruction',
			key: 'instruction',
		},
		{
			key: 'deliveryPeriod',
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
		},
		{
			title: '备注',
			dataIndex: 'note',
		}
    ]
    
    const formList = {
		nameAllLike: {
			title: '非标点',
			widget: 'input',
			placeholder: '请输入非标点',
			type: 'string',
			max: 100
		},
		instructionAllLike: {
			title: '非标点说明',
			widget: 'input',
			placeholder: '请输入非标点说明',
			type: 'string',
			max: 100
		}
	}
	useEffect(() => {
		getPage()
		setList([])
		return () => {
			setSelectData([])
		}
	}, [state])

	useMount(() => {
        getPage()
        console.log(props.chosenList)
	})

	useUnmount(() => {
		resetState()
		setSelectData([])
		setSelectedRowKeys([])
	})

	const { visible, onOk, onCancel } = props
	const onClose = () => {
		resetState()
		setSelectedRowKeys([])
		setSelectData([])
		onCancel()
	}
	const handleOk = () => {
		onOk(selectData[0])
	}

	return (
		<Modal
			width={1200}
			open={visible}
			closable
			title="选择非标点"
			footer={[
				<Button ghost type="primary" onClick={() => onClose()}>
					取消
				</Button>,
				<Button type="primary" disabled={selectedRowKeys.length == 0} onClick={() => handleOk()}>
					确定
				</Button>
			]}
			onOk={handleOk}
			onCancel={onClose}
			style={{ height: '80%' }}
		>
			<HeaderForm
				schema={formList}
				submit={(e: any) => setState((prev: Param) => ({ ...prev, ...e }))}
				reset={() => resetState()}
			/>
			<Table
				loading={showLoading}
				rowSelection={{
					type: 'radio',
					selectedRowKeys,
					onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
						setSelectedRowKeys(selectedRowKeys)
						setSelectData(selectedRows)
					},
					getCheckboxProps: (record: any) => ({
						disabled: props.chosenList.includes(record.id)
					})
				}}
				columns={columns}
				rowKey="id"
				dataSource={list}
				pagination={false}
			/>
		</Modal>
	)
}

export default ChooseTable
