import Template from '@/components/template'
import { Button } from '@shared/deps/antd'
import { FC, useState } from '@shared/deps/react'
import { exportPriceList } from '../../../until'
import { PRICE_TYPE_ENUM } from '../../../config'

interface IProps {
	priceId: number
	priceType: PRICE_TYPE_ENUM
	permission: string
}

const ExportBtn: FC<IProps> = (props: IProps) => {
	const { priceId, priceType, permission } = props
	const [exportLoading, setExportLoading] = useState(false)
	return (
		<Template type="btn" src={permission}>
			<Button
				type="primary"
				onClick={() => exportPriceList([priceId], priceType, setExportLoading)}
				loading={exportLoading}
				style={{ marginLeft: 8 }}
			>
				导出
			</Button>
		</Template>
	)
}

export default ExportBtn
