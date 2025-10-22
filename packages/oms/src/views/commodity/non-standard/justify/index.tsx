import { Button, Cascader, Form, Space, Divider, message, Table } from '@shared/deps/antd'
import { useDynamicList } from '@shared/deps/ahooks'
import { PlusOutlined, CloseOutlined } from '@ant-design/icons'
import { useBoolean } from '@/hooks'
import { useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from '@shared/deps/react'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { addJustify, getNonStandardDetail } from '@/api/commodity/non-standard'
import EditTable from '../components/edit-table'
import DetailHeader from '../components/detail-header'
import { getDictInfo } from '@/utils'
import ChooseModal from '../components/choose-modal'
import { NonStandardDetail, NonStandardItem, NonStandardJustifyItem } from '../types'
import _ from '@shared/deps/lodash'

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

	useEffect(() => {
		state?.id &&
			getNonStandardDetail(state.id).then(res => {
				console.log(res.data)
				setDetail(res.data)
			})
	}, [state?.id])

    const submit = () => {
		addJustify({
            nonstandardPointId: state.id,
            categoryIdList: detail?.categoryList.map(i=> i.pathIdList[i.pathIdList.length - 1]),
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
					navigate('/admin/commodity/non-standard')
				} else {
                    if (res.popupType == 2) {
                        setModalData({
                            title: '调整失败',
                            description: res.data.failureReason,
                            onCancel: () => confirmModal.off(),
                            warningMsg: '调整失败，请检查！',
                            content: (
                                <Table
                                    columns={[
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
                                    ]}
                                    dataSource={res.data.failureType == 1?res.data.nonstandardPointNameList:res.data.categoryNamePathList}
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
				}
			})
			.catch(err => {
				console.log(err)
				setModalData({
					title: '调整失败',
					description: '',
					onCancel: () => confirmModal.off(),
					warningMsg: '调整失败，请检查！',
					content: err.msg,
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
	const getChooseItem = (item: NonStandardItem) => {
		console.log(item)
		ref?.current?.addItem({ ...item, type: undefined })
		chooseModal.off()
	}
	const add = () => {
		ref?.current?.addItem({ type: '1', id: new Date() })
	}
	return (
		<>
			{detail && <DetailHeader detail={detail} options={dict['commodity_nonstandard_point_status']} />}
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
				cancel={() => navigate('/admin/commodity/non-standard')}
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
