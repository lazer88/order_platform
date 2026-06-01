import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Button, Cascader, Form, Space, Divider, message, Table } from '@shared/deps/antd'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useDynamicList } from '@shared/deps/ahooks'
import { PlusOutlined, CloseOutlined } from '@ant-design/icons'
import { useBoolean } from '@/hooks'

import { useEffect, useRef, useState } from '@shared/deps/react'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { addJustify, getNonStandardCategoryTree, getNonStandardDetailForAdjust } from '@/api/commodity/non-standard'
import EditTable from '../components/edit-table'
import DetailHeader from '../components/detail-header'
import { getDictInfo, ReactBus } from '@/utils/common'
import ChooseModal from '../components/choose-modal'
import { NonStandardDetail, NonStandardItem, NonStandardJustifyItem } from '../types'
import _ from '@shared/deps/lodash'
import TitleBar from '@/components/title-bar'
type CateNode = {
    id: number
    name:string
    level: number
    parentId: number
    disable: boolean
    children: CateNode[] | []
}
const dict = await getDictInfo(
	'commodity_nonstandard_point_status,commodity_nonstandard_point_adjust_status,commodity_nonstandard_point_adjust_detail_type',
	false,
	void 0
)
export default () => {
	const navigate = useNavigate()
	const { state }: { state: any } = useLocation()
	const ref = useRef<any>()
	const [detail, setDetail] = useState<NonStandardDetail>()
	const [form] = Form.useForm()
	const [chosenList, setChosenList] = useState([])
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	const [confirmModalVisible, confirmModal] = useBoolean()
	const [chooseModalVisible, chooseModal] = useBoolean()
    const [options, setOptions] = useState<CateNode[]>([])
	
    useEffect(() => {
		state?.id &&
			getNonStandardDetailForAdjust(state.id).then(res => {
                form.setFieldValue('categoryIdList',res.data.categoryList.map((i:any) => i.pathIdList) )
				setDetail(res.data)
            })
        getOptions()
	}, [state?.id])

    const submit = () => {
        addJustify({
            nonstandardPointId: state.id,
            categoryIdList: form?.getFieldValue('categoryIdList')?.map((i: any)=> i[i.length - 1]),
			adjustDetailList: ref.current.list.map((o: any) => ({
				type: o.type,
				item: {
					deliveryPeriod: o.deliveryPeriod,
					id: _.isNumber(o.id) ? o.id : null,
					instruction: o.instruction,
					name: o.name,
					note: o.note
				}
			}))
		})
			.then(res => {
				if (res.data.resultFlag) {
					message.success('非标点调整成功')
					ReactBus.$emit('closeCurrentPage')
				} else {
                        setModalData({
                            title: '调整失败',
                            description: res.data.failureReason,
                            onCancel: () => confirmModal.off(),
                            warningMsg: '调整失败，请检查！',
                            content: (
                                <Table
                                    columns={res.data.failureType == 1?[
                                        {
                                            title: '序号',
                                            dataIndex: 'id',
                                            render: (_: any, record: any, index: number) => <>{index + 1}</>
                                        },
                                        {
                                            title: '非标点',
                                            dataIndex: 'nonStandardPointName'
                                        },
                                        {
                                            title: '非标点说明',
                                            dataIndex: 'nonStandardPointInstruction'
                                        }
                                    ]: [
                                        {
                                            title: '序号',
                                            dataIndex: 'id',
                                            render: (_: any, record: any, index: number) => <>{index + 1}</>
                                        },
                                        {
                                            title: '类目',
                                            dataIndex: 'categoryNamePathList'
                                        }]}
                                    dataSource={res.data.failureType == 1?res.data.nonstandardPointNameList:res.data.categoryNamePathList.map((o: string) => ({categoryNamePathList: o}))}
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
            }).catch((err) => {
                if (err.response?.data?.popupType == 2 || err.popupType == 2) {
                    setModalData({
                            title: '调整失败',
                            description: err.response?.data?.msg || err?.msg,
                            onCancel: () => confirmModal.off(),
                            warningMsg: '调整失败，请检查！',
                            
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
        const treeList = (data: any) => {
		return data?.map((item: any) => {
            return {
                ...item,
                children: item.children?.length > 0 ? treeList(item.children) : [],
                disabled: item.disable || item.children?.every((p: CateNode) => p.disable)
            }
		})
	}
	const getChooseItem = (item: NonStandardItem) => {
		ref?.current?.addItem({ ...item, type: undefined })
		chooseModal.off()
    }
        const getOptions = () => {
            getNonStandardCategoryTree({ nonstandardPointId : state?.id}).then(res => {
                setOptions(treeList(res.data))
            })
        }
	const add = () => {
		ref?.current?.addItem({ type: '1', id: new Date() })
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
			<EditTable
				buttonList={[
					{
						type: 'primary',
						onClick: () => add(),
						children: (
							<>
								<PlusOutlined />
								新增非标点
							</>
						)
					},
					{
						type: 'primary',
						onClick: () => {
							setChosenList(
								ref.current.list
									.filter((i: NonStandardJustifyItem) => ['2', '3'].includes(i.type + ''))
									.map((o: NonStandardJustifyItem) => o.id)
							)
							chooseModal.on()
                        },
                        children: (
							<>
								选择非标点
							</>
						)
					}
				]}
				list={[]}
				formRef={ref}
				submit={submit}
				cancel={() => navigate('/commodity/non-standard')}
			/>
			{chooseModalVisible && (
				<ChooseModal
					id={state.id}
					chosenList={chosenList}
					visible={chooseModalVisible}
					onCancel={() => chooseModal.off()}
					onOk={item => getChooseItem(item)}
				/>
			)}
			{confirmModalVisible && <CompConfirmModal visible={confirmModalVisible} {...modalData} />}
		</>
	)
}
