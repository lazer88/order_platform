import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import Drawer, { DrawerProps } from '@/components/drawer'
import { Button, Spin, Table, message } from '@shared/deps/antd'
import { useBoolean } from '@/hooks'
import { useSetState } from '@shared/deps/ahooks'
import { SetState } from '@shared/deps/ahooks'
import ResultModal, { ModuleProps } from '../../../components/result-modal'
import {
	getConsultDetailById,
	getProjectDetailById,
	receiveConsultOrder,
	secondOrderConsultAdjustPriceSubmit,
	viewConsultDetail
} from '@/api/consult/order'
import { MyDrawerProps, TShowType } from '../interface'
import { getBtnJurisdiction } from '@/utils'
import Children, { REPLY_TYPE } from './children'
import { ConsultData, IOpptyPermissionKeyRes } from './interface'
import { queryTaskFormFieldPermission } from '@/api/order-management/order/approve'
import modules from './index.module.scss'
import dayjs from '@shared/deps/dayjs'
import TitleBar from '@/components/title-bar'
import { FormDetail } from '../../../components/form-detail'
import { getProjectColumns, goodsColumns } from '../detail/config'
import { getConsultColumns, machineColumns, ortherFormColumns, productColumns, scoreColumns } from './config'

export interface Iprops {
	drawerConfig?: MyDrawerProps
	setDrawerConfig: SetState<MyDrawerProps>
	state: TShowType
	dict: any
}
export default function index({ drawerConfig, setDrawerConfig, state, dict }: Iprops) {
	const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})
	const [consultDetail, setConsultDetail] = useSetState<ConsultData>({}) // 咨询信息详细
	const [projectDetail, setProjectDetail] = useState({}) //项目信息
	const [loading, setLoading] = useBoolean(false)
	const [permissionKey, setPermissionKey] = useState<IOpptyPermissionKeyRes>({
		invisibleFieldTags: [],
		uneditableFieldTags: []
	}) //列表字段不可查看和不可编辑权限
	const ref = useRef<any>()
	useEffect(() => {
		if (drawerConfig?.open) {
			// 获取详情和权限信息
			setLoading.on()
			getConsultDetail()
			queryTaskFormFieldPermission({
				processInstanceId: state?.processInstanceId
			}).then(({ data }) => {
				console.log('是这么22222222222222222', data)
				setPermissionKey(data)
				// const { invisibleFieldTags, uneditableFieldTags } = data
				// // 审批人没有审批权限 不出现
				// if (uneditableFieldTags.includes('appointDeliverBaseList')) {
				// 	setIsEdit(false)
				// }
			})
		}
	}, [drawerConfig?.open])
	// 检测是否有权限查看
	const checkEditPermission = useMemo(() => {
		const data: Record<any, Record<any, { check: boolean; edit?: boolean; name?: string }>> = {
			deliveryReply: {
				//机组信息评分信息 答复vo，
				projectUnitQty: { check: true, edit: false }, //项目机组数量
				unitSpecificationQuantity: { check: true, edit: false }, //机组规格数量
				selectionRating: { check: true, edit: false }, //选型评分
				deductionPoints: { check: true, edit: false }, //扣分点
				otherDescription: { check: true, edit: false } //扣分点说明
			},
			replyDeviceDetailsVO: {
				importDeviceDetailButton: { check: true, edit: false }, // 导入按钮权限
				unitPriceInclTax: { check: true, edit: false }, //机组价格
				unitElectricalPriceInclTax: { check: true, edit: false }, //电气价格
				unitSparePartsPriceInclTax: { check: true, edit: false }, //散件拼装费
				totalUnitPriceInclTax: { check: true, edit: false }, //机组汇总价格
				subtotalInclTax: { check: true, edit: false }, //小计价格
				assemblyFeeTotalInclTax: { check: true, edit: false }, //拼装费总价格
				factoryPrice: { check: true, edit: false }, //拼装费总价格

				requestValidityPeriod: { check: true, edit: false }, // 询价单的有效期（月）
				quoteIncludesTax: { check: true, edit: false }, //本报价单含税
				additionalNotes: { check: true, edit: false } //补充说明
			}
		}
		permissionKey?.invisibleFieldTags?.forEach((i: string) => {
			Object.values(data).map(v => {
				if (v[i]) {
					// v[i].check = true
					v[i].check = false
				}
			})
		})

		return data
	}, [permissionKey])
	/* 获取咨询单详情 */
	const getConsultDetail = async () => {
		try {
			let res: any = await viewConsultDetail({ consultId: state?.id })
			let { deliveryReply, replyDeviceDetailsVO } = res.data
			deliveryReply.deductionPoints = deliveryReply?.deductionPoints?.split(',')
			setConsultDetail({
				...res.data
			})
			//根据项目id查询项目详情信息
			let res2: any = await getProjectDetailById({ id: res?.data?.opptyProjectId })
			setProjectDetail({ ...res2.data, engineeringDescription: res.data.engineeringDescription })
			setLoading.off()
		} catch (error) {
			setLoading.off()
		}
	}

	return (
		<div>
			<Drawer
				{...drawerConfig}
				onClose={() => setDrawerConfig({ open: false })}
				maskClosable={false}
				footer={
					<div className="footer-center" style={{ padding: '4px' }}>
						<Button type="primary" ghost onClick={() => setDrawerConfig({ open: false })}>
							关闭
						</Button>
					</div>
				}
			>
				{drawerConfig?.open && (
					<Spin spinning={loading} style={{ marginBottom: '48px', position: 'relative' }}>
						<div className={modules.boaseData}>
							<div className={modules['boaseData-tit']}>
								<span>咨询单号：</span>
								<i>{consultDetail?.code}</i>
							</div>
							<div className={modules['boaseData-cont']}>
								<div className={modules['boaseData-cont-item']}>
									<span>申请人</span>
									<i>{consultDetail?.applicationPerson}</i>
								</div>
								<em></em>
								<div className={modules['boaseData-cont-item']}>
									<span>申请人联系电话</span>
									<i>
										{consultDetail.applicationPersonPhone}
									</i>
								</div>
								<em></em>
								<div className={modules['boaseData-cont-item']}>
									<span>申请时间</span>
									<i>
										{consultDetail?.applicationTime
											? dayjs(consultDetail?.applicationTime).format('YYYY-MM-DD HH:mm:ss')
											: ''}
									</i>
								</div>
							</div>
						</div>
						<TitleBar label="项目信息"></TitleBar>
						<FormDetail
							columns={getProjectColumns()}
							labelStyle={{ width: '140px' }}
							datas={projectDetail}
						></FormDetail>
						<div style={{ marginBottom: '45px' }}></div>
						<TitleBar label="咨询信息"></TitleBar>
						<div className={modules.card}>
							<TitleBar label="产品信息"></TitleBar>
							<FormDetail
								columns={goodsColumns(consultDetail)}
								labelStyle={{ width: '140px' }}
								datas={consultDetail}
							></FormDetail>
							<div style={{ marginBottom: '45px' }}></div>
							<TitleBar label="咨询内容"></TitleBar>
							<FormDetail
								columns={getConsultColumns(dict, undefined, consultDetail)}
								labelStyle={{ width: '140px' }}
								datas={consultDetail}
							></FormDetail>
							<div style={{ marginBottom: '45px' }}></div>
							<div>
								<TitleBar label="答复内容"></TitleBar>

								<div>
									{consultDetail?.[REPLY_TYPE.DELIVERYREPLY] && (
										<>
											{/* 机组信息 */}
											<FormDetail
												columns={machineColumns(
													checkEditPermission[REPLY_TYPE.DELIVERYREPLY],
													consultDetail
												)}
												labelStyle={{ width: '140px' }}
												datas={consultDetail?.[REPLY_TYPE.DELIVERYREPLY]}
											></FormDetail>
											{/* 评分信息 */}
											<FormDetail
												columns={scoreColumns(
													checkEditPermission[REPLY_TYPE.DELIVERYREPLY],
													dict
												)}
												labelStyle={{ width: '140px' }}
												datas={consultDetail?.[REPLY_TYPE.DELIVERYREPLY]}
											></FormDetail>
										</>
									)}
								</div>
								{/* 产品列表信息 */}
								<div>
									<div style={{ display: 'flex', alignItems: 'flex-start' }}>
										<div style={{ width: '180px', marginRight: '7px', textAlign: 'right' }}>
											二类产品列表:
										</div>
										<div style={{ flex: 1, width: 0 }}>
											<Table
												style={{ marginBottom: '20px' }}
												columns={productColumns(
													checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO],
													dict,
													undefined,
													'see'
												)}
												dataSource={
													consultDetail?.replyDeviceDetailsVO?.deviceDetailVOList ?? []
												}
												pagination={false}
											></Table>
										</div>
									</div>
									<FormDetail
										columns={ortherFormColumns(
											checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO]
										)}
										labelStyle={{ width: '179px' }}
										datas={consultDetail?.[REPLY_TYPE.REPLYDEVICEDETAILSVO]}
									></FormDetail>
								</div>
							</div>
						</div>
					</Spin>
				)}
			</Drawer>
		</div>
	)
}
