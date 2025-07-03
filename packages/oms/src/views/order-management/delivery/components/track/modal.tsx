import React, { useEffect, useState } from '@shared/deps/react'
import AMapLoader from '@amap/amap-jsapi-loader'
import { Drawer, Modal } from '@shared/deps/antd'
import { getDeliveryPath, getCurrentPosition } from '@/api/order-mangement/delivery'
import StartIcon from '@/assets/images/icons/start-icon.png'
import EndIcon from '@/assets/images/icons/end-icon.png'
import van from '@/assets/images/icons/van.png'
import Table from './table'
import modules from './index.module.scss'
import dayjs from '@shared/deps/dayjs'
type TrackItem = {
	address: string
	longitude: number
	latitude: number
	location: string
	gpsTime: string
	speed: number
	direction: number
}
type Path = {
	fromLocation: string
	destination: string
	finished: boolean
	trackList: TrackItem[]
}
const Index = ({ open, onClose, item }: { open: boolean; onClose: () => void; item: any }) => {
	const getTrace = () => {
		return new Promise((resolve, reject) => {
			getDeliveryPath(item?.waybillNum ?? '').then(res => {
				getCurrentPosition(item?.waybillNum ?? '').then(posRes => {
					if (res.data) {
						const { data }: { data: Path } = res
						resolve({
							finished: data?.finished ?? '',
							fromLocation: data?.fromLocation?.split(',').map(Number),
							destination: data?.destination?.split(',').map(Number),
							lineArr: data?.trackList?.map(o => [o.longitude ?? '', o.latitude ?? '']),
							currentAddress: posRes?.data?.addressDetail || '',
							currentPosition: posRes?.data?.location?.split(','),
							currentTime: posRes?.data?.locationTime ?? ''
						})
					} else {
						reject('')
					}
				})
			})
		})
	}

	useEffect(() => {
		// window._AMapSecurityConfig = {
		// 	securityJsCode: '727956ad60887efab3e417c6c598c7c7'
		// }
		AMapLoader.load({
			key: '76422401ad5c9d4bafc0b39b39f63657', // 申请好的Web端开发者Key，首次调用 load 时必填
			version: '2.0', // 指定要加载的 JSAPI 的版本，缺省时默认为 1.4.15
			plugins: ['AMap.Scale', 'AMap.Driving'] //插件列表
		})
			.then(AMap => {
				let amap = new AMap.Map('mapContainer', {
					// mapcontainer为容器的id
					zoom: 15, //初始化地图层级
					center: [113.496584, 22.234576] //初始化地图中心点
				})
				getTrace().then((path: any) => {
					// 灰色路径 默认从起点开始拼接已走过的路径
					// 运单未完成时要拼接未走过的那段高德规划路径
					var traceLineList: number[][] = [path?.fromLocation, ...path?.lineArr]

					var driving = new AMap.Driving({
						// 驾车路线规划策略，AMap.DrivingPolicy.LEAST_TIME是最快捷模式
						policy: 0
					})
					driving.search(
						path?.lineArr?.[path?.lineArr.length - 1], //已走过的轨迹最后一个坐标
						path?.destination, // 物流终点
						(status: string, result: any) => {
							// 未出错时，result即是对应的路线规划方案
							console.log(status, result)
							const _result = result.routes && result.routes?.[0]?.steps
							//未完成 拼接规划路径
							if (!path.finished) {
								_result &&
									_result.map((route: any) => {
										route?.['path']?.forEach((route: any) => {
											traceLineList.push([route.lng, route.lat])
										})
									})
							}
							// 灰色路径
							var polylineInstance = new AMap.Polyline({
								map: amap,
								path: traceLineList,
								lineJoin: 'round',
								strokeColor: '#BCC8E3',
								strokeWeight: 4,
								isOutline: true,
								outlineColor: '#a4b0ca',
								strokeOpacity: 1,
								borderWeight: 2
							})
							amap.add(polylineInstance)

							// //紫色路径
							var passedPolylineInstance = new AMap.Polyline({
								map: amap,
								strokeColor: '#503FA6',
								lineJoin: 'round',
								path: [path?.fromLocation, ...path?.lineArr],
								strokeWeight: 4,
								strokeOpacity: 1,
								isOutline: true,
								outlineColor: '#a593ff',
								borderWeight: 2
							})
						}
					)

					// 货车icon
					const markerInstance = new AMap.Marker({
						map: amap,
						icon: van,
						opacity: 1,
						position: path?.currentPosition,
						offset: new AMap.Pixel(-37, -36),
						autoRotation: true,
						angle: -90
					})
					// 起始点icon
					var startIcon = new AMap.Icon({
						image: StartIcon,
						size: new AMap.Size(57, 68),
						imageSize: new AMap.Size(57, 58),
						imageOffset: new AMap.Pixel(-10, 0)
					})
					// 将 icon 传入 marker
					var startMarker = new AMap.Marker({
						position: new AMap.LngLat(path?.fromLocation?.[0], path?.fromLocation?.[1]),
						icon: startIcon,
						offset: new AMap.Pixel(-13, -30)
					})

					// 终点icon
					var endIcon = new AMap.Icon({
						size: new AMap.Size(57, 58),
						image: EndIcon,
						imageSize: new AMap.Size(57, 58),
						imageOffset: new AMap.Pixel(-10, 0)
					})
					// 将 icon 传入 marker
					var endMarker = new AMap.Marker({
						position: new AMap.LngLat(path?.destination?.[0], path?.destination?.[1]),
						icon: endIcon,
						offset: new AMap.Pixel(-13, -30)
					})

					// 位置信息文本框
					var currentPositionMarker = new AMap.Marker({
						content:
							'<div class="position-marker">' +
							'<h3 style="color: #ffffff;">' +
							path?.currentAddress?.slice(0, 10) +
							'...' +
							'</h3>' +
							'<div>当前位置</div>' +
							dayjs(path?.currentTime).format('YYYY/MM/DD HH:mm') +
							'</div>',
						position: path?.currentPosition,
						offset: new AMap.Pixel(-100, -150),
						draggable: true,
						title: path?.currentAddress
					})
					amap.add([startMarker, endMarker, currentPositionMarker])
					if (path?.lineArr?.length > 0) {
						// markerInstance.on('moving', (e: any) => {
						// 	passedPolylineInstance.setPath(e.passedPath)
						// })
						amap.setFitView()
						console.log([path?.fromLocation, ...path?.lineArr])
						// markerInstance.moveAlong([path?.fromLocation, ...path?.lineArr], {
						// 	// 每一段的时长
						// 	duration: 100 //可根据实际采集时间间隔设置
						// 	// JSAPI2.0 是否延道路自动设置角度在 moveAlong 里设置
						// })
						// markerInstance.movealong(amap.add([currentPositionMarker]))
					}
				})

				return () => {
					amap.destroy()
				}
			})
			.catch(e => {
				console.log(e)
			})
	}, [open])

	return (
		<Drawer className={modules['logistics-drawer']} title={'物流轨迹'} width={'85%'} open={open} onClose={onClose}>
			<Table currentItem={item} />
			<div id="mapContainer" style={{ width: '100%', height: '100%' }}></div>
		</Drawer>
	)
}

export default Index
