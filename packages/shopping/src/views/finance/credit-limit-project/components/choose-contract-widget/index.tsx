import { Select } from '@shared/deps/antd'
import { FC, useEffect, useRef } from '@shared/deps/react'
import { FormInstance, Schema } from '@/components/form-render'
import { getDictDetails, showStringByLength } from '@/utils/common'
import { useSetState } from '@shared/deps/ahooks'
import ChooseModal from '@/components/choose-modal'
import { useBoolean } from '@/hooks'
import { getContract } from '@/api/monthly'
import { BaseSelectRef } from 'rc-select'
import { getAuthContractOpptyInfo } from '@/api/finance/project-credit-limit'
import type { WidgetAddonsType } from '@shared/deps/form-render'
import { IAuthContractOpptyInfoItem } from '@/interface/credit-limit'
import { ObjectMapStructure } from '@/utils/dict.handler'

interface Props {
	addons?: WidgetAddonsType
	options: any[]
	value?: any
	onChange: (e: any) => void
	onChangeContract?: (data: IAuthContractOpptyInfoItem) => void
	onResetContract?: () => void
	defaultOptions?: any[]
	disabled?: boolean
	api?: Function
	searchObj?: any
}
interface State {
	options: {
		value: number
		label: string
	}[]
}

const dict = await getDictDetails(`contract_status,contract_type`, false, ObjectMapStructure)

const statusColor: { [key: string]: string } = {
	已暂停: '#9d9d9d',
	已终止: '#f1761c',
	已结束: '#98d28b',
	已变更: '#f1761c',
	已完成: '#45af2e',
	履约中: '#503fa6'
}

const ChooseContractWidget: FC<Props> = ({ api = getAuthContractOpptyInfo, searchObj, ...props }) => {
	const selectRef = useRef<BaseSelectRef>(null)
	const [state, setState] = useSetState<State>({
		options: []
	})

	useEffect(() => {
		if (props.defaultOptions?.length) {
			setState({
				options: props.defaultOptions
			})
		}
	}, [props.defaultOptions])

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
		contractNoAllLike: {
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
			title: '合同名称',
			dataIndex: 'contractName',
			render: (text: string, record: any) => {
				return text ? showStringByLength(text, 16) : '--'
			}
		},
		{
			title: '合同编号',
			dataIndex: 'contractNo',
			render: (v: any) => v || '--'
		},
		{
			title: '合同类型',
			dataIndex: 'contractType',
			render: (v: any) => {
				return dict?.contract_type?.[v] ?? '--'
			}
		},
		{
			title: '合同状态',
			dataIndex: 'contractStatus',
			render: (v: any) => {
				const text = dict?.contract_status?.[v]
				return text ? <span style={{ color: statusColor[text], fontWeight: 'bold' }}>{text}</span> : '--'
			}
		}
		// {
		// 	title: '合同状态',
		// 	dataIndex: 'planStatus',
		// 	render: (text: string | number, record: any) => (
		// 		<span style={{ color: getPlanStatusColor(+text), fontWeight: 'bold' }}>
		// 			{dict?.order_month_plan_status?.find((i: any) => i.value == text)?.label}
		// 		</span>
		// 	)
		// },
	]

	const onFocus = () => {
		if (props.disabled) {
			return
		}
		selectRef.current?.blur()
		onShowCon.on()
	}
	const conSubmit = (data?: IAuthContractOpptyInfoItem) => {
		if (!data) {
			return
		}
		const obj = { value: data?.id, label: data?.contractName }
		setState({ options: [obj] })
		props.addons?.setValues?.({
			[props.addons?.dataPath]: obj.value
		})
		props.onChangeContract?.(data)
		props.addons?.removeErrorField(props.addons?.dataPath)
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
				onClick={onFocus}
				onClear={() => {
					props.onResetContract?.()
				}}
				disabled={props.disabled}
			/>
			<ChooseModal
				searchObj={searchObj}
				visible={showCon}
				title="选择合同"
				type="radio"
				schemaList={chooseConList}
				columns={chooseConColumns}
				getList={api}
				onClose={() => onShowCon.off()}
				onSubmit={conSubmit}
			></ChooseModal>
		</div>
	)
}
export default ChooseContractWidget
