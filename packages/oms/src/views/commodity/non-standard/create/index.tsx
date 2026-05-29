import { Button, Cascader, Form, Input, InputNumber, Space, Table, Typography, message } from '@shared/deps/antd'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import TitleBar from '@/components/title-bar'
import { PlusOutlined } from '@/assets/images/icons'
import { useBoolean } from '@/hooks'
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from '@shared/deps/react'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { createNonStandard, editNonStandard, getNonStandardCategoryTree } from '@/api/commodity/non-standard'
import EditTable from '../components/edit-table'
import { NonStandardDetail, NonStandardJustifyItem } from '../types'
type CateNode = {
	id: number
	name: string
	level: number
	parentId: number
	disable: boolean
	children: CateNode[] | []
}
interface Item {
	name?: string
	instruction?: string
	note?: string
	id: React.Key
	deliveryPeriod?: number
}
export default ({ id, detail }: { id: number; detail: NonStandardDetail }) => {
	const navigate = useNavigate()
	const ref = useRef<any>()
	const [options, setOptions] = useState<any[]>([])
	const [form] = Form.useForm()
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	const [confirmModalVisible, confirmModal] = useBoolean()

	const getOptions = () => {
		getNonStandardCategoryTree().then(res => {
			setOptions(treeList(res.data))
		})
	}

	const treeList = (data: any) => {
		return data?.map((item: any) => {
			return {
				...item,
				children: item.children?.length > 0 ? treeList(item.children) : [],
				disabled: item.disable || item.children?.every((p: CateNode) => p.disable)
			}
		})
	}
	useEffect(() => {
		getOptions()
		return () => {
			setOptions([])
		}
	}, [])

	const submit = (isUserCustomization: boolean) => {
		form.validateFields(['categoryIdList']).then(res => {
			console.log(res)
			if (id) {
				editNonStandard({})
			} else {
				createNonStandard({
					itemList: ref?.current?.list.map((i: any) => ({ ...i, id: null })),
					categoryIdList: form.getFieldValue('categoryIdList')?.map((i: any) => {
						return i[i.length - 1]
					}),
					isUserCustomization: Number(isUserCustomization)
				})
					.then(res => {
						if (res.data.resultFlag) {
							message.success('新增商品非标点成功')
							navigate(toAdminPath('/commodity/non-standard'))
						} else {
							setModalData({
								title: '新增失败',
								description: res.data.failureReason,
								onCancel: () => confirmModal.off(),
								warningMsg: '新增失败，请检查！',
								content: (
									<Table
										columns={[
											{
												title: '序号',
												dataIndex: 'id',
												render: (_: any, record: any, index: number) => <>{index + 1}</>
											},
											{
												title: '商品类目',
												dataIndex: 'cate'
											}
										]}
										dataSource={res.data.categoryNamePathList.map((i: string) => ({ cate: i }))}
									/>
								),
								footer: [
									{
										key: 'back',
										type: 'primary',
										onClick: () => confirmModal.off(),
										btnText: '确定'
									}
								]
							})
							confirmModal.on()
						}
					})
					.catch(err => {
						console.log(err)
						setModalData({
							title: '新增失败',
							description: err.data.failureReason,
							onCancel: () => confirmModal.off(),
							warningMsg: '新增失败，请检查！',
							content: (
								<Table
									columns={[
										{
											title: '序号',
											dataIndex: 'id',
											render: (_: any, record: any, index: number) => <>{index + 1}</>
										},
										{
											title: '商品类目',
											dataIndex: 'cate'
										}
									]}
									dataSource={err.data.categoryNamePathList.map((i: string) => ({ cate: i }))}
								/>
							),
							footer: [
								{
									key: 'back',
									type: 'primary',
									onClick: () => confirmModal.off(),
									btnText: '确定'
								}
							]
						})
						confirmModal.on()
					})
			}
		})
	}

	const add = () => {
		ref?.current?.addItem({ id: new Date() })
	}

	return (
		<>
			<Form
				form={form}
				initialValues={{
					categoryIdList: detail?.categoryList
				}}
			>
				<TitleBar label="商品选择" />
				<Form.Item
					label="商品类目"
					name="categoryIdList"
					rules={[{ required: true, message: '请选择商品类目' }]}
				>
					<Cascader
						multiple
						showSearch
						fieldNames={{ label: 'name', value: 'id', children: 'children' }}
						options={options}
						placeholder="请选择商品类目"
						style={{ width: 400 }}
						displayRender={(label: string[]) => label.join('/')}
						showCheckedStrategy="SHOW_CHILD"
						maxTagCount={2}
					/>
				</Form.Item>
			</Form>
			<TitleBar label="非标点信息" />
			<EditTable
				formRef={ref}
				buttonList={[
					{
						type: 'primary',
						onClick: () => add(),
						children: (
							<>
								<PlusOutlined />
								新增
							</>
						)
					}
				]}
				type="create"
				list={(detail?.itemList as NonStandardJustifyItem[]) || []}
				submit={submit}
				cancel={() => navigate(toAdminPath('/commodity/non-standard'))}
			/>

			{confirmModalVisible && <CompConfirmModal visible={confirmModalVisible} {...modalData} />}
		</>
	)
}
