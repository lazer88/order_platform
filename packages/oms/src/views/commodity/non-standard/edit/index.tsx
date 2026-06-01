
import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useEffect, useRef, useState } from '@shared/deps/react'
import {
	createNonStandard,
	editNonStandard,
	getNonStandardCategoryTree,
	getNonStandardDetailForEdit
} from '@/api/commodity/non-standard'
import { NonStandardDetail, NonStandardJustifyItem } from '../types'
import { PlusOutlined } from '@/assets/images/icons'
import TitleBar from '@/components/title-bar'
import { Cascader, Button, Table, message, Form } from '@shared/deps/antd'
import EditTable from '../components/edit-table'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { useBoolean } from '@/hooks'
import _ from '@shared/deps/lodash'
type CateNode = {
    id: number
    name:string
    level: number
    parentId: number
    disable: boolean
    children: CateNode[] | []
}

const Index = () => {
	const { state }: { state: any } = useLocation()
	const [detail, setDetail] = useState<NonStandardDetail | null>(null)

	const navigate = useNavigate()
	const ref = useRef<any>()
	const [options, setOptions] = useState<CateNode[]>([])
	const [form] = Form.useForm()
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	const [confirmModalVisible, confirmModal] = useBoolean()
	const getOptions = () => {
		getNonStandardCategoryTree({ nonstandardPointId : state?.id}).then(res => {
			setOptions(treeList(res.data))
		})
	}
	useEffect(() => {
		getOptions()
    }, [])
    
    const treeList = (data: any) => {
		return data?.map((item: any) => {
            return {
                ...item,
                children: item.children?.length > 0 ? treeList(item.children) : [],
                disabled: item.disable || item.children?.every((p: CateNode) => p.disable)
            }
		})
	}
	const [isUserCustomization, setIsUserCustomization] = useState<boolean>()
	useEffect(() => {
		state?.id &&
			getNonStandardDetailForEdit(state.id).then(res => {
				ref.current.setList(res.data.itemList)
				form.setFieldValue(
					'categoryIdList',
					res.data.categoryList.map((i: any) => i.pathIdList)
				)
                setIsUserCustomization(Boolean(res.data.isUserCustomization))
                getOptions()
			})

		return () => {
			setDetail(null)
		}
	}, [state?.id])
	const submit = (isUserCustomization: boolean) => {
		form.validateFields(['categoryIdList']).then(res => {
			if (state?.id) {
				editNonStandard({
					id: state.id,
					itemList: ref?.current?.list.map((i: any) => ({ ...i, id: _.isNumber(i.id) ? i.id : null })),
					isUserCustomization: Number(isUserCustomization),
					categoryIdList: form.getFieldValue('categoryIdList')?.map((i: any) => {
						return i[i.length - 1]
					})
				})
					.then(res => {
						if (res.data.resultFlag) {
							message.success('编辑商品非标点成功')
							navigate('/commodity/non-standard')
						} else {
							setModalData({
								title: '编辑失败',
								description: res.data.failureReason,
								onCancel: () => confirmModal.off(),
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
						if (err.popupType == 2) {
							setModalData({
								title: '编辑失败',
								description: err.data?.failureReason || '编辑非标点',
								onCancel: () => confirmModal.off(),
								warningMsg: '保存失败，请检查！',
								content:
									(err.data && (
										<Table
											pagination={false}
											columns={[
												{
													title: '商品类目',
													dataIndex: 'cate'
												}
											]}
											dataSource={err.data.categoryNamePathList.map((i: string) => ({ cate: i }))}
										/>
									)) ||
									err.msg,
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
					categoryIdList: detail?.categoryList.map(i => i.pathIdList)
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
						fieldNames={{ label: 'name', value: 'id', children: 'children' }}
						options={options}
						placeholder="请选择商品类目"
						displayRender={(label: string[]) => label.join('/')}
						style={{ width: 400 }}
						showCheckedStrategy="SHOW_CHILD"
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
				cancel={() => navigate('/commodity/non-standard')}
				customizationSwitch={isUserCustomization}
			/>

			{confirmModalVisible && <CompConfirmModal visible={confirmModalVisible} {...modalData} />}
		</>
	)
}

export default Index
