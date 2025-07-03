import Drawer from '@/components/drawer'
import { Button, message } from '@shared/deps/antd'
import GetFromData from './form'
import { FormInstance } from '@shared/deps/form-render'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { commodityDetail, detail, multiUpdateAll, multiUpdateBaseInfo, multiUpdatePic, update } from '@/api/commodity-management'
import noPicturePng from '@/assets/images/icons/noPicturePng.png'

interface Props {
	id: any
	type: number
	open: boolean
	commodityId: number
	selectCheck: any
	onSubmit: Function
	onDrawerClose: () => void
	setOpenDrawer?: Function
	setDrawerData?: Function
}
export default function DetailDrawer(props: Props) {
	const { id, commodityId, open, type, selectCheck, onDrawerClose, onSubmit, setOpenDrawer, setDrawerData } = props
	const [state, setState] = useState<any>()
	const formRef = useRef<FormInstance>(null)

	const baseInfoList = ['description', 'titleConfigType', 'titleConfigValue', 'titleInputValue'] //基础信息
	const picList = ['mainPicture', 'pictureSource', 'subPictureList']
	const titVal: Record<number, string> = {
		4: '基础信息',
		5: '商品组图',
		6: '基础信息&组图',
	}
	const postConfig: any = {
		4: {
			list: baseInfoList,
			url: multiUpdateBaseInfo
		},
		5: {
			list: picList, //商品组图,
			url: multiUpdatePic
		},
		6: {
			list: [...baseInfoList, ...picList],
			url: multiUpdateAll
		}
	}
	const handleSubmit = async () => {
		const fromData = await formRef.current?.validateFields()
		const param = {
			id: id,
			commodityId: commodityId,
			description: fromData.description,
			mainPicture: fromData.mainPicture_edit ? fromData.mainPicture_edit[0]?.src : undefined,
			subPictureList: fromData.subPictureList_edit?.map((i: { src: string }) => i.src),
			titleConfigType: fromData.titleConfigType,
			pictureSource: fromData.pictureSource ?? undefined,
			titleInputValue: fromData.titleInputValue ?? null,
			titleConfigValue:
				fromData.titleConfigType === 1
					? fromData.titleConfigValue[0]?.label
						? fromData.titleConfigValue?.map((i: { value: string }) => i.value)
						: fromData.titleConfigValue ?? null
					: null,
			// 生产编码
			productionCodeList: fromData.checkCode ?? []
		}
		if (type == 2) {
			if (state?.applicationDimension === 1 && fromData.checkCode.length === 0) {
				message.error('未勾选上架到商城的生产用编码')
			} else {
				update(param)
					.then(() => {
						message.success('保存成功')
						onSubmit()
					})
					.catch(({ popupType, msg }) => {
						if (popupType == 2) {
							message.error(msg)
						}
					})
			}
		}
		else {
			const data = Object.fromEntries(postConfig[type].list.map((key: string) => [key, (param as any)[key]]))
			postConfig[type].url({ shelfIdList: id, ...data }).then((res: any) => {
				if (res.code == '00000') onSubmit(res.data)
			})
		}
	}
	useEffect(() => {
		if ([1, 2].includes(type)) {
			detail({ id: id, commodityId: commodityId }).then(async (res: any) => {
				const noPictureList = [{ name: ' ', size: 0, noPicture: true, src: noPicturePng }]
				let data = {
					titleConfigType: res.data.titleConfigType,
					titleInputValue: res.data.titleInputValue,
					titleConfigValue: res.data.titleConfigValue,
					description: res.data.description,
					pictureSource: res.data.pictureSource ?? 1,
					commodityDetailList: {},
					applicationDimension: res.data.applicationDimension,
					...(type == 1
						? {
							mainPicture_show: res.data.mainPicture
								? [
									{
										name: ' ',
										size: 0,
										src: res.data.mainPicture
									}
								]
								: noPictureList,
							subPictureList_show: res.data.subPictureList?.length
								? res.data.subPictureList.map((i: string) => {
									return {
										name: ' ',
										size: 0,
										src: i
									}
								})
								: noPictureList,
							// 自动获取
							pictureSource_show: res.data.mainPicture
								? [
									{
										name: ' ',
										size: 0,
										src: res.data.mainPicture
									}
								]
								: noPictureList,
							pictureSourceA_show: res.data.subPictureList?.length
								? res.data.subPictureList.map((i: string) => {
									return {
										name: ' ',
										size: 0,
										src: i
									}
								})
								: noPictureList
						}
						: {
							mainPicture_edit:
								res.data.mainPicture && res.data.pictureSource == 2
									? [
										{
											name: ' ',
											size: 0,
											src: res.data.mainPicture
										}
									]
									: [],
							subPictureList_edit:
								res.data.subPictureList?.length && res.data.pictureSource == 2
									? res.data.subPictureList.map((i: string) => {
										return {
											name: ' ',
											size: 0,
											src: i
										}
									})
									: []
						}),

					// 生产编码
					productionCodeInfos: res.data.productionCodeInfos ?? [],
					checkCode: res.data.productionCodeInfos?.map((i: { id: number }) => i.id)
				}
				await commodityDetail(commodityId).then(ress => {
					data.commodityDetailList = {
						brand: ress.data.brand ?? '', // 品牌
						series: ress.data.series ?? '', // 系列
						model: ress.data.model ?? '', // 型号
						categoryBig: ress.data.categoryBig ?? '' // 大类
					}
				})
				setState(data)
			})
		} else {
			setState({})
		}
	}, [])

	return (
		<Drawer
			title={<span style={{ fontWeight: 'bold' }}>{type === 1 ? '查看' : [4, 5, 6].includes(type) ? `批量编辑 (${titVal[type]})` : '编辑'}</span>}
			open={open}
			// okButtonProps={{ loading: loading }}
			onClose={onDrawerClose}
			onOk={handleSubmit}
			width={750}
			footer={
				<div className="footer-node">
					{1 === type ? (
						<Button type="primary" loading={false} onClick={() => onDrawerClose()}>
							关闭
						</Button>
					) : <>
						<Button type="primary" ghost onClick={() => onDrawerClose()}>
							取消
						</Button>
						<Button type="primary" loading={false} onClick={() => handleSubmit()}>
							{[4, 5, 6].includes(type) ? '批量' : ''}保存
						</Button>
					</>}
				</div>
			}
		>
			<GetFromData setOpenDrawer={setOpenDrawer} setDrawerData={setDrawerData} state={props} editState={state} selectCheck={selectCheck} formRef={formRef}></GetFromData>
		</Drawer>
	)
}
