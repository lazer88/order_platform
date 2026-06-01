import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Button, Col, Row, Steps, Space, message, Table } from '@shared/deps/antd'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import React, { useState, useEffect, useRef } from '@shared/deps/react'
import modules from '../components/create.module.scss'
import ModelSelectCommodity from '../components/model-select-commodity'
import { getDictInfo } from '@/utils/common'

import warningIcon from '@/assets/images/icons/warning.png'
import addSuccess from '@/assets/images/icons/addSuccess.png'
import { FormInstance, WidgetProps, Schema } from '@shared/deps/form-render'
import GetFromData from '../components/form'
import { useSetState } from '@shared/deps/ahooks'
import { create } from '@/api/commodity-management'
import type { ColumnsType } from '@shared/deps/antd'

interface Item {
	id: number
	category: string
	brand: string
	model: string
	code: string
	unit: string
}
interface State {
	id: number
	loading: boolean
	type: number
	open: boolean
}

export default function index(props: State) {
	const formRef = useRef<FormInstance>(null)
	const navigate: any = useNavigate()
	const [current, setCurrent] = useState<number>(0) //当前进度
	const [editState, setEditState] = useState()
	const [state, setState] = useSetState<State>({
		id: 0,
		type: 0,
		loading: true,
		open: false
	})
	// 商品列表
	const [rowSelect, setRowSelect] = useState<Item[]>([])
	const [commoditySelectRowKey, setCommoditySelectRowKey] = useState<React.Key[]>([])
	const commoditySlectChange = (newSelectedRowKeys: React.Key[], selectedRows: any) => {
		setCommoditySelectRowKey(newSelectedRowKeys)
	}
	const commoditySelect = {
		selectedRowKeys: commoditySelectRowKey,
		onChange: commoditySlectChange
	}
	const deleteRow = (list: React.Key[]) => {
		setCommoditySelectRowKey(commoditySelectRowKey.filter(i => !list.includes(i)))
		return rowSelect.filter(i => !list.includes(i.id))
	}
	const [failData, setFailData] = useState<any>({
		failVOList: [],
		failNum: 0,
		successNum: 0
	})
	const FormFooter: JSX.Element = (
		<Row justify="center">
			<Space>
				{[0, 1].includes(current) && (
					<Button
						type="primary"
						ghost
						onClick={() => {
							navigate('/commodity-management/grounding-commodity')
						}}
					>
						取消
					</Button>
				)}
				{current == 0 && (
					<Button
						type="primary"
						ghost
						onClick={() => {
							rowSelect.length > 0 ? next() : message.error('请选择商品')
						}}
					>
						下一步
					</Button>
				)}
				{current == 1 && (
					<>
						<Button
							type="primary"
							ghost
							onClick={() => {
								prev()
							}}
						>
							上一步
						</Button>
						<Button
							type="primary"
							onClick={async () => {
								const fromData = await formRef?.current?.validateFields()
								const param = {
									commodityIdList: rowSelect?.map(i => i.id),
									description: fromData.description,
									mainPicture: fromData.mainPicture_edit
										? fromData.mainPicture_edit[0]?.src
										: undefined,
									subPictureList: fromData.subPictureList_edit?.map((i: { src: string }) => i.src),
									titleConfigType: fromData.titleConfigType,
									titleInputValue: fromData.titleInputValue ?? undefined,
									titleConfigValue: fromData.titleConfigValue ?? undefined,
									pictureSource: fromData.pictureSource ?? undefined
								}
								create(param).then(res => {
									setFailData({
										successNum: res.data.successNum,
										failNum: res.data.failNum,
										failVOList: res.data.failVOList
									})
									next()
								})
							}}
						>
							提交
						</Button>
					</>
				)}
				{current == 2 && (
					<>
						<Button
							onClick={() => {
								navigate('/commodity-management/grounding-commodity')
							}}
						>
							关闭
						</Button>
						<Button
							type="primary"
							onClick={() => {
								setEditState(undefined)
								setRowSelect([])
								setCurrent(0)
							}}
						>
							继续新增
						</Button>
					</>
				)}
			</Space>
		</Row>
	)
	const listFailRecord: ColumnsType<any> = [
		{
			title: '序号',
			width: 60,
			align: 'center',
			dataIndex: 'id',
			render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
		},
		{
			title: '操作',
			width: 100,
			dataIndex: 'id',
			render: (text: number, record: any) => (
				<a style={{ color: '#ff4d4f' }} onClick={record => setRowSelect(deleteRow([text]))}>
					删除
				</a>
			)
		},
		{
			title: '类目',
			width: 300,
			dataIndex: 'category'
		},
		{
			title: '品牌',
			width: 120,
			dataIndex: 'brand'
		},
		{
			title: '型号',
			width: 170,
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			width: 170,
			dataIndex: 'code'
		},
		{
			title: '单位',
			width: 80,
			dataIndex: 'unit'
		}
	]
	const listFailRecords: ColumnsType<any> = [
		{
			title: '序号',
			width: 60,
			align: 'center',
			dataIndex: 'id',
			render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
		},
		{
			title: '类目',
			width: 300,
			dataIndex: 'category'
		},
		{
			title: '型号',
			width: 170,
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			width: 170,
			dataIndex: 'code'
		},
		{
			title: '失败原因',
			width: 300,
			dataIndex: 'reason'
		}
	]
	const steps = [
		{
			title: <span style={{ fontWeight: 'bold' }}>选择商品</span>,
			content: (
				<div>
					<div style={{ display: 'flex', justifyContent: 'space-between' }}>
						<Space>
							<Button
								type="primary"
								onClick={() => {
									setVisible(true)
								}}
							>
								选择商品
							</Button>
							{commoditySelectRowKey.length > 0 ? (
								<Button
									danger
									onClick={() => {
										setRowSelect(deleteRow(commoditySelectRowKey))
										// setRowSelect
										// commoditySelectRowKey
									}}
								>
									批量删除
								</Button>
							) : null}
						</Space>
						<div>
							<span>
								已选择 <span style={{ color: 'blue' }}>{commoditySelectRowKey.length}</span> 项
							</span>
						</div>
					</div>
					<Table
						style={{ marginTop: '15px' }}
						rowSelection={commoditySelect}
						columns={listFailRecord}
						dataSource={rowSelect}
						rowKey={(record: { id: number }) => record.id}
						pagination={false}
					></Table>
					<div style={{ marginTop: '10px' }}>{FormFooter}</div>
				</div>
			)
		},
		{
			title: <span style={{ fontWeight: 'bold' }}>填写商品信息</span>,
			content: (
				<div className={modules.content}>
					<div style={{ width: '800px' }}>
						<div className={modules.warning}>
							<div>
								<img src={warningIcon} />
								<span>
									以下可为已选择的商品统一配置【商品标题】【商品图组】，若要分开配置，请提交后，再选择商品单独配置
								</span>
							</div>
						</div>
						<GetFromData state={state} editState={editState} formRef={formRef}></GetFromData>
						<div style={{ marginTop: '10px' }}>{FormFooter}</div>
					</div>
				</div>
			)
		},
		{
			title: <span style={{ fontWeight: 'bold' }}>完成</span>,
			content: (
				<>
					<div className={modules.content}>
						<div className={modules.addSuccess}>
							<img src={addSuccess} />
							<span>新增完成</span>
							{failData.failNum > 0 ? (
								<div className={modules.numberSuccess}>
									<span>
										成功<span style={{ color: 'green' }}>{failData.successNum}</span>条
									</span>
									<span>
										失败<span style={{ color: 'red' }}>{failData.failNum}</span>条
									</span>
								</div>
							) : (
								<div>
									<span>
										成功<span style={{ color: 'green' }}>{failData.successNum}</span>条
									</span>
								</div>
							)}
						</div>
					</div>
					{failData.failVOList?.length > 0 && (
						<Table
							columns={listFailRecords}
							dataSource={failData.failVOList}
							rowKey={(record: { id: string }) => record.id}
							pagination={false}
						></Table>
					)}
					<div style={{ marginTop: '10px' }}>{FormFooter}</div>
				</>
			)
		}
	]
	// 选择数据
	const next = () => {
		setCurrent(current + 1)
	}
	const prev = () => {
		setEditState(formRef.current?.getValues())
		setCurrent(current - 1)
	}
	const [visible, setVisible] = useState(false)
	useEffect(() => {}, [])
	return (
		<div className={modules['create-opportunity']}>
			<Row>
				<Col span={12} offset={6}>
					<Steps current={current} labelPlacement="vertical" items={steps}></Steps>
				</Col>
			</Row>
			<div className={modules['steps-content']}>
				<div>{steps[current].content}</div>
			</div>
			<ModelSelectCommodity
				setRowSelect={setRowSelect}
				rowSelect={rowSelect}
				visible={visible}
				setVisible={setVisible}
			></ModelSelectCommodity>
		</div>
	)
}
