import { showStringByLength } from '@/utils/common'
import modules from './header-info.module.scss'
import OverLine from '@/components/overLine'
import dayjs from '@shared/deps/dayjs'
import { dict } from '../config'
import { PRICE_TYPE_NAME } from '../../config'

interface Props {
	headInfo: any
}

type InfoType = {
	label: string
	value: string
	render?: (val?: any) => void
}

const HeaderInfo: React.FC<Props> = props => {
	const {  headInfo } = props

	const headerConfig: InfoType[] = [
		{ label: '负责人', value: 'responsiblePersonName', render: (val: string) => <>{showStringByLength(val, 5)}</> },
		{
			label: '产品线',
			value: 'productLineValue',
			render: (val: number) => <>{dict.commodity_product_line_value[val]}</>
		},
		{
			label: '开始时间',
			value: 'beginTime',
			render: (val: number) => <>{dayjs(val).format('YYYY-MM-DD')}</>
		},
		{
			label: '结束时间',
			value: 'endTime',
			render: (val: number) => <>{dayjs(val).format('YYYY-MM-DD')}</>
		},
		{
			label: '备注说明',
			value: 'remark',
			render: (val: string) => <OverLine overLine={1}>{val || '/'}</OverLine>
		}
	]
	return (
		<>
			<div style={{ marginBottom: 8, fontSize: 16, fontWeight: 600, color: '#333333' }}>
				{showStringByLength(`${PRICE_TYPE_NAME[headInfo?.type]}：${headInfo?.name}`, 30)}
			</div>
			<div className={modules.info}>
				{headerConfig.map((i: InfoType, index: number) => {
					return (
						<div
							className={
								index == headerConfig.length - 1 ? modules['info-singleLast'] : modules['info-single']
							}
						>
							<span className={modules['info-label']}>{i.label}</span>
							<span className={modules['info-value']}>
								{i.render ? i.render(headInfo?.[i.value]) : headInfo?.[i.value]}
							</span>
						</div>
					)
				})}
			</div>
		</>
	)
}

export default HeaderInfo
