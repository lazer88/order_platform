import { Row, Space, Button, Table } from '@shared/deps/antd'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { useNavigate } from 'react-router-dom'
import { useRef, useState } from '@shared/deps/react'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
import { DictHandler, getDictDetails, toPrice } from '@/utils/common'
import { PlusOutlined } from '@ant-design/icons'
import { useBoolean } from '@/hooks'
import GoodsTable, { CommodityItem } from '../goods-table'
import chooseOpp from './components/choose-opp'
import chooseCon from './components/choose-con'
import { isNull } from '@shared/deps/lodash'

// const dict = await getDictDetails(
// 	'order_month_plan_adjust_relation_contract_info,commodity_product_line_value,',
// 	false,
// 	'',
// 	false
// )

const dict = await DictHandler('order_month_plan_adjust_relation_contract_info,commodity_product_line_value', {
	defaults: false,
	valueToNumber: false
})

interface props {
	prev: Function
	submit: Function
	wholeData: any
}
export default function Index(props: props) {
	const { wholeData, prev, submit } = props
	const navigate: any = useNavigate()
	const formRef = useRef<FormInstance>(null)
	const [showGoods, onShowGoods] = useBoolean(false)
	const [tableData, setTableData] = useState<any>([])

	const getGoods = (data?: any) => {
		setTableData(data)
		console.log(data, 'getGoods')
	}

	const baseColumns = [
		{
			fixed: 'left',
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: CommodityItem, index: number) => {
				return <>{index + 1}</>
			}
		},
		{
			title: '系列',
			dataIndex: 'categoryName',
			render: (v: string) => v || '--'
		},
		{
			title: '产品线',
			dataIndex: 'productLineValue',
			render: (text: string) => <>{dict?.commodity_product_line_value?.find(i => i.value == text)?.label || ''}</>
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			render: (v: string) => v || '--'
		},
		{
			title: '单位',
			dataIndex: 'unit',
			render: (v: string) => v || '--'
		},
		{
			title: '供货期',
			dataIndex: 'deliveryPeriod'
		},
		{
			title: '价格(元)',
			dataIndex: 'price',
			render: (text: number, record: any) => {
				if (isNull(text)) {
					return '--'
				}
				return (
					<div>
						{text && text !== 0 && record?.isPriceVisible ? (
							<span style={{ color: '#F1761C' }}>￥{toPrice(Number(text))}</span>
						) : (
							'￥--.--'
						)}
					</div>
				)
			}
		},
		{
			with: 80,
			title: '价格类型',
			dataIndex: 'price',
			render: (text: number, record: any) => {
				if (isNull(text)) {
					return '暂无价格'
				}
				return '基准价'
			}
		}
		// {
		// 	title: '可下单数量',
		// 	dataIndex: 'orderQty',
		// 	render: (text: number, record: CommodityItem) => <>{text || text == 0 ? text : 0}</>
		// },
	]
	const columns: any = [
		...baseColumns,
		...[
			{
				title: '选择数量',
				dataIndex: 'adjustQty',
				render: (text: number, record: CommodityItem) => <>{text || text == 0 ? text : 0}</>
			}
		]
	]
	const FormFooter: JSX.Element = (
		<Row justify="center">
			<Space>
				<Button
					type="primary"
					ghost
					onClick={() => {
						navigate(toPath('/monthly'), { state: { tab: 3 } })
					}}
				>
					取消
				</Button>
				<Button
					type="primary"
					ghost
					onClick={() => {
						let obj = { planArr: tableData }
						prev(obj)
					}}
				>
					上一步
				</Button>
				<Button
					type="primary"
					onClick={async () => {
						formRef?.current?.validateFields().then(res => {
							let datas = formRef.current?.getValues()
							submit(tableData, datas)
						})
					}}
				>
					下一步
				</Button>
			</Space>
		</Row>
	)
	const titleBar = (props: any) => <TitleBar {...props} />

	const schema = (dict: Record<string, any>) => {
		const obj: any = {
			type: 'object',
			column: 2,
			labelWidth: 160,
			displayType: 'row',
			properties: {
				opptyInfoName: {
					type: 'string',
					widget: 'titleBar',
					props: {
						label: '关联信息'
					},
					cellSpan: 2
				},
				opptyInfoId: {
					title: '商机名称',
					type: 'string',
					widget: 'chooseOpp',
					rules: [{ required: true, message: '请选择商机' }]
				},
				opptyInfoCode: {
					title: '商机编号',
					type: 'string',
					widget: 'input',
					disabled: true
				},
				contractInfo: {
					type: 'string',
					title: '合同信息',
					widget: 'radio',
					props: {
						options: dict.order_month_plan_adjust_relation_contract_info
					},
					rules: [{ required: true, message: '请选择调整类型' }]
				},
				contractId: {
					title: '关联合同',
					type: 'string',
					widget: 'chooseCon',
					dependencies: ['opptyInfoId'],
					hidden: '{{formData.contractInfo !=1 }}',
					props: {
						options: []
					},
					rules: [{ required: true, message: '请选择关联合同' }]
				},
				contractFile: {
					type: 'string',
					title: '上传合同文件',
					widget: 'inlineUpload',
					hidden: '{{formData.contractInfo !=2 }}',
					props: {
						upName: '上传文件',
						multiple: true,
						maxNum: 1,
						singleMaxSize: 10,
						singleDocumentMaxSize: 10,
						accept: '.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
						description:
							'(支持格式：.zip .rar .doc .docx .pdf .xls .xlsx .csv .ppt .png .jpg，文件大小在10M以内)'
					},
					rules: [
						{
							required: true,
							message: '请上传附件'
						}
					]
				},
				fileInfo: {
					type: 'string',
					title: '上传说明文件',
					widget: 'inlineUpload',
					hidden: '{{formData.contractInfo !=3}}',
					props: {
						upName: '上传文件',
						multiple: true,
						maxNum: 1,
						singleMaxSize: 10,
						singleDocumentMaxSize: 10,
						accept: '.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
						description:
							'(支持格式：.zip .rar .doc .docx .pdf .xls .xlsx .csv .ppt .png .jpg，文件大小在10M以内)'
					},
					rules: [
						{
							required: true,
							message: '请上传附件'
						}
					]
				},
				contractName: {
					type: 'string',
					widget: 'titleBar',
					props: {
						label: '选择商品'
					},
					cellSpan: 2
				}
			}
		}
		return obj
	}
	return (
		<>
			<div>
				<FormRender
					ref={formRef}
					colon={false}
					schema={schema(dict)}
					widgets={{
						titleBar,
						chooseOpp,
						chooseCon
					}}
				/>
				<Button type="primary" onClick={() => onShowGoods.on()}>
					<PlusOutlined />
					选择商品
				</Button>
				<Table
					scroll={{ x: 1500 }}
					columns={columns}
					dataSource={tableData}
					rowKey={record => record.commodityId}
					pagination={false}
				></Table>
			</div>
			<div style={{ marginTop: '10px' }}>{FormFooter}</div>

			{showGoods && (
				<GoodsTable
					title="选择商品"
					type="checkbox"
					wholeData={wholeData}
					columns={[...baseColumns]}
					visible={showGoods}
					onClose={() => onShowGoods.off()}
					onSubmit={getGoods}
				/>
			)}
		</>
	)
}
