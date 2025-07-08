import { Select, message } from '@shared/deps/antd'
import { useRef } from '@shared/deps/react'
import {  Schema } from '@/components/form-render'
import { showStringByLength } from '@/utils/common'
import { useSetState } from '@shared/deps/ahooks'
import ChooseModal from '@/components/choose-modal'
import { useBoolean } from '@/hooks'
import dayjs from '@shared/deps/dayjs'
import { getContract } from '@/api/monthly'
import { BaseSelectRef } from 'rc-select'

interface Props {
	addons?: any
	options: any[]
	value?: any
	onChange: (e: any) => void
}
interface State {
	options: {
		value: number
		label: string
	}[]
}

const Index = (props: Props) => {
	const oppId = props.addons.dependValues[0] || null
	const selectRef = useRef<BaseSelectRef>(null)
	const [state, setState] = useSetState<State>({
		options: []
	})
	const [showCon, onShowCon] = useBoolean(false)

	const chooseConList: Schema = {
		contractNameAllLike: {
			type: 'string',
			title: '合同名称',
			max: 255,
			placeholder: '请输入合同名称',
			props: {
				allowClear: true
			}
		},
		contractNo: {
			type: 'string',
			title: '合同编码',
			max: 18,
			placeholder: '请输入合同编码',
			props: {
				allowClear: true
			}
		}
	}

	const chooseConColumns: any = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 70,
			fixed: true,
			render: (text: string, record: any, index: number) => <div style={{ textAlign: 'center' }}>{index + 1}</div>
		},
		{
			title: '合同编号',
			dataIndex: 'contractNo'
		},
		{
			title: '合同名称',
			dataIndex: 'contractName',
			render: (text: string, record: any) => showStringByLength(text, 16)
		},
		// {
		// 	title: '合同状态',
		// 	dataIndex: 'planStatus',
		// 	render: (text: string | number, record: any) => (
		// 		<span style={{ color: getPlanStatusColor(+text), fontWeight: 'bold' }}>
		// 			{dict?.order_month_plan_status?.find((i: any) => i.value == text)?.label}
		// 		</span>
		// 	)
		// },
		{
			title: '负责人',
			dataIndex: 'personInCharge'
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			render: (_: any, record: any) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.createdTime)
				const bTime = +new Date(b.createdTime)
				return aTime - bTime
			}
		}
	]
	const onFocus = () => {
		selectRef.current?.blur()
		oppId ? onShowCon.on() : message.warning(`请先选择商机`)
	}
	const conSubmit = (data?: any) => {
		const obj = { value: data.id, label: data.contractName }
		setState({ options: [obj] })
		props.addons?.setValueByPath?.(props.addons?.dataPath, obj.value)
		props.addons?.setValueByPath?.('contractName', obj.label)
	}

	return (
		<div style={{ width: '100%' }}>
			<Select
				ref={selectRef}
				value={props.value}
				placeholder={'请选择'}
				allowClear
				labelInValue
				open={false}
				options={state.options}
				notFoundContent={null}
				onChange={props.onChange}
				onFocus={onFocus}
			/>
			<ChooseModal
				visible={showCon}
				title="选择合同"
				type="radio"
				searchObj={{ opptyProjectId: oppId }}
				schemaList={chooseConList}
				columns={chooseConColumns}
				getList={getContract}
				onClose={() => onShowCon.off()}
				onSubmit={conSubmit}
			></ChooseModal>
		</div>
	)
}
export default Index
