import { Row, Col, Descriptions } from '@shared/deps/antd'
import { useEffect, useMemo, useState } from '@shared/deps/react'
import Drawer from '@/components/drawer'
import { lookProductLine } from '@/api/system/product-line'

interface props {
	id: number
	visible: boolean
	lineOption: { value: string; label: string }[]
	onClose: Function
}
export default function Index(props: props) {
	const { id, visible, lineOption } = props
	const [data, setData] = useState<any>({})

	useEffect(() => {
		if (props.visible) {
			init(id)
		}
	}, [props])
	const init = (id: number) => {
		lookProductLine(id)
			.then((res: any) => {
				const { data, code } = res
				if (code == '00000') {
					setData(data)
				}
			})
			.catch(() => {})
	}
	const onClose = () => {
		props.onClose()
	}
	return (
		<div>
			<Drawer
				width={480}
				title="产品线详情"
				open={visible}
				okButtonProps={{ show: false }}
				closeButtonProps={{ type: 'primary', value: '关闭' }}
				onClose={() => onClose()}
			>
				<Row>
					<Descriptions
						column={1}
						labelStyle={{ color: '#9d9d9d', justifyContent: 'flex-end', width: 100 }}
						contentStyle={{ marginRight: 20 }}
					>
						<Descriptions.Item label="产品线">
							{lineOption?.find((i: any) => i.value == data?.productLine)?.label}
						</Descriptions.Item>
						<Descriptions.Item label="商品类目">
							<div>
								{data?.categoryList?.map((i: any, index: number) => (
									<span
										key={index}
										style={{
											display: 'inline-block',
											background: '#D9D7E4',
											marginRight: '12px',
											marginBottom: '12px',
											padding: '5px 8px'
										}}
									>
										{i.pathName}
									</span>
								))}
							</div>
						</Descriptions.Item>
					</Descriptions>
				</Row>
			</Drawer>
		</div>
	)
}
