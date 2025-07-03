import { Form, Input, message, Tree } from '@shared/deps/antd'
import type { DirectoryTreeProps, TreeProps } from '@shared/deps/antd'
import CompDrawer from '@/components/drawer'
import { SearchOutlined } from '@ant-design/icons'
import React, { RefObject, useEffect, useMemo, useState } from '@shared/deps/react'
import themeConfigToken from '@/const/theme-config-token'
import { isNull } from '@shared/deps/lodash'

interface IPeoples {
	nickname?: string
	id?: number | string
	position?: number
	type?: number
}
interface IOrgan {
	checkable?: boolean
	disabled?: boolean
	label?: string
	id: number | string
	key: string
	type?: number
	children?: IOrgan[]
	orgUserList?: IPeoples[] | null
	title?: React.ReactElement | string
}
interface Iprops {
	ref?: RefObject<any>
	treeData: any //接口机构数据（可包含机构和人员 ）
	setTreeData: any //当special传true时，这个必传 修改原数据
	defaultSelectedKeys?: any[] //需要回显的父组件中的数据
	title: string // 标题
	placeholder?: string // 查询
	onClose: () => void
	getUserArr: (e: any) => void //点击确认后的事件，用于获取机构或者人员的信息，（机构名或者人员名取label）
	visible: boolean
	getContainer?: HTMLElement | false
	width?: number
	checkable?: boolean
	ifGetOrg?: boolean // 是否单纯选择机构或者人员 如果是机构选择，会过滤掉人员
	isChildrenDrawer?: boolean //弹窗是否从父弹窗的侧边弹出
	special?: boolean //true->组织树一次可添加一个组织，一条组织路径只能授权一个组织（即：需对该公司已授权组织及本次已添加组织，及其所有子组织、父路径组织，置为不可选）。
}
export default function addTeam(prop: Iprops) {
	const {
		treeData,
		setTreeData,
		title,
		visible,
		onClose,
		checkable,
		getUserArr,
		getContainer,
		width,
		ifGetOrg,
		placeholder,
		isChildrenDrawer = false,
		special = false
	} = prop
	const [form] = Form.useForm()
	const [myVisible, setMyVisible] = useState(false)

	const [searchValue, setSearchValue] = useState('')

	const [autoExpandParent, setAutoExpandParent] = useState(true)
	const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])
	const [transfer, setTransfer] = useState<any[]>([])
	const [checkedKeys, setCheckedKeys] = useState<any[]>([])

	const [thisSelect, setThisSelect] = useState<number[]>([]) //当前点击复选框的id

	useEffect(() => {
		setMyVisible(visible)
		if (visible) {
			setSearchValue('')
			setAutoExpandParent(true)
			setExpandedKeys([])
			setTransfer([])
			setCheckedKeys(prop.defaultSelectedKeys || [])
			form.setFieldsValue({ search: '' })
		}
	}, [visible])
	// 找到搜索内容所在的key
	const getParentKey = (key: string, tree: IOrgan[]): React.Key => {
		let parentKey: React.Key
		for (let i = 0; i < tree.length; i++) {
			const node = tree[i]
			if (node.children) {
				if (node.children.findIndex(item => item.key === key) > -1) {
					parentKey = node.key
				} else if (getParentKey(key, node.children)) {
					parentKey = getParentKey(key, node.children)
				}
			}
		}
		return parentKey!
	}

	// 搜索内容改变了，改变newTreeData中对应内容的样式
	useEffect(() => {
		// if (searchValue.length == 0) return
		newTreeData = generateList(treeData, searchValue, '')
		const newExpandedKeys = userList
			.map((item: any) => {
				if (item.label && item.label.indexOf(searchValue) > -1 && searchValue.length > 0) {
					return getParentKey(item.key, treeData)
				}
				return null
			})
			.filter(item => item)

		setExpandedKeys(newExpandedKeys as React.Key[])
		setAutoExpandParent(true)
	}, [searchValue])

	// 机构用户搜索
	const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value
		setSearchValue(value)
	}

	// 过滤原数据，获得机构树和所有子树的列表数据（用于搜索）
	let [newTreeData, userList, generateList] = useMemo(() => {
		console.log('treeData', treeData)

		const userList: {
			parentId: string
			id: number | string
			nickName: string
			key: string
		}[] = []
		const generateList = (
			data: IOrgan[],
			searchVal: string,
			parentId: number | string,
			isorganChange?: boolean
		) => {
			let arr: IOrgan[] = []
			arr = data.map((val: any) => {
				if (val.orgUserList && !ifGetOrg) {
					let userArr = []
					userArr = val.orgUserList.map((v: any) => {
						return {
							label: v.position === 1 ? v.nickname + '（负责人）' : v.nickname,
							title: v.position === 1 ? v.nickname + '（负责人）' : v.nickname,
							disabled: v.hasOwnProperty('canChoosed') && !isNull(v.canChoosed) ? !v?.canChoosed : false,
							key: 'userId-' + v.id,
							type: 2
						}
					})
					if (!val.children) {
						val['children'] = []
						val.children.push(...userArr)
					} else {
						val.children = userArr.concat(...val.children)
						// .push(...userArr)
					}
					val.orgUserList = null
				}
				if (parentId) {
					val.parentId = parentId + '-' + val.id
				} else {
					val.parentId = '1'
				}
				if (val.type != 2) {
					val.title = val.label
					val.key = val.id + ''
				}
				if (val.hasOwnProperty('canChoosed') && !val.canChoosed && !isNull(val.canChoosed)) {
					val.disabled = true
				}
				if (isorganChange) {
					userList.push(val)
				}
				if (val.label.indexOf(searchVal) > -1 && searchVal.length > 0) {
					val.title = <span style={{ color: themeConfigToken.colorPrimary }}>{val.label}</span>
				} else {
					val.title = val.label
				}
				if (val.children) {
					generateList(val.children, searchVal, val.parentId, isorganChange)
				}
				return val
			})
			return arr
		}
		if (treeData.length == 0) return [[], [], generateList]
		return [generateList(treeData, '', '', true), userList, generateList]
	}, [treeData])

	// 树展开时候的事件
	const onExpand: DirectoryTreeProps['onExpand'] = (keys, info) => {
		setExpandedKeys(keys)
		setAutoExpandParent(false)
	}
	// 点击选择树后的事件
	const onSelect: TreeProps['onSelect'] = (key: any, e) => {
		console.log(key, 111)

		if (!checkable) setTransfer(userList.filter((val: any) => val.key === key[0]))
	}
	const onDetermine = () => {
		if (transfer.length > 0) {
			if (!checkable) {
				if (ifGetOrg) {
					// onEditClose()
					getUserArr(transfer)
				} else {
					if (transfer[0].key.indexOf('userId') === -1) {
						return message.warning('请选择员工再进行确认！')
					} else {
						// onEditClose()
						getUserArr(transfer)
					}
				}

				return
			}
			// onEditClose()
			getUserArr(transfer)
		} else {
			if (checkable) return message.warning(`请勾选需要添加的${ifGetOrg ? '机构' : '员工'}再进行确认！`)
			else message.warning(`请选择${ifGetOrg ? '机构' : '员工'}再进行确认！`)
		}
	}
	const onEditClose = () => {
		// setMyVisible(false)
		// onClose()
	}

	const onCheck = (keys: any, e: any) => {
		if (!special) {
			return setCheckedKeys(keys)
		}
		console.log(keys, e, userList,checkedKeys)
		let myUserList: {
			parentId: string
			id: number | string
			nickName: string
			key: string
		}[] = JSON.parse(JSON.stringify(userList))
		const thisId = e.node.id
		if (checkedKeys.findIndex(v => v == thisId) == -1) {
			let disableArr: (number | string | undefined)[] = []

			e.checkedNodes.map((item: { id: number }) => {
				if (item.id != thisId && checkedKeys.findIndex(v => v == item.id) == -1) {
					disableArr.push(item.id)
				}
			})
			disableArr.push(...e.halfCheckedKeys.map((v: number) => v * 1))
			let disKey: any[] = []
			const fixdata = (tree: IOrgan[]) => {
				let arr = []
				arr = tree.map((v: IOrgan) => {
					if (disableArr.includes(v.id) && e.node.id != v.id) {
						v.disabled = true
						disKey.push(v.id)
					}
					if (v.children) {
						fixdata(v.children)
					}
					return v
				})
				return arr
			}
			// console.log(fixdata(newTreeData))
			setTreeData(fixdata(treeData))

			setCheckedKeys([thisId + '', ...checkedKeys])
		} else {
			setCheckedKeys([...keys])

			// 获取 子节点所有id
			let ids: any[] = []
			const fixdata = (tree: IOrgan[], cancelArr?: (number | string)[]) => {
				let arr = []

				arr = tree?.map(v => {
					ids.push(Number(v.id) * 1)
					if ((cancelArr?.findIndex(item => item == v.id) != -1 && v.id != 1) || !keys.length) {
						v.disabled = false
					}

					if (v.children) {
						fixdata(v.children, cancelArr)
					}
					return v
				})
				return arr
			}
			fixdata(e.node.children)
			console.log('ids', ids)
			// 获取所有父节点id。获取的同时判断每一层的兄弟节点是否存在选中，如果存在兄弟选中状态，则该父节点不用获取
			let parentId = e.node.parentId
			let idArr = parentId.split('-')
			console.log('idArr', idArr)
			let cancelArr: any[] = []
			keys = keys.map((v: string | number) => {
				return myUserList.find(item => item.id == v)?.parentId
			})
			console.log('keys', keys)

			idArr.map((v: any, index: string | number) => {
				if (v != userList[0].id && v != e.node.id) {
					let have = false
					keys.map((item: any) => {
						if (item.includes(v)) {
							have = true
						}
					})
					if (!have) {
						cancelArr.push(v)
					}
				}
			})
			console.log('cancelArr', cancelArr, ids)

			setTreeData(fixdata(treeData, [...ids, ...cancelArr]))
		}
	}

	useEffect(() => {
		if (userList.length) {
			if (ifGetOrg) {
				let transfer = userList.filter(val => {
					return checkedKeys.findIndex((v: string) => v === val.key) > -1
				})
				setTransfer(transfer)
			} else {
				let transfer = userList.filter(val => {
					return checkedKeys.findIndex((v: string) => v === val.key && v.indexOf('userId') > -1) > -1
				})
				// console.log(transfer)
				setTransfer(transfer)
			}
		}
	}, [checkedKeys, userList])

	let [checkableTitle] = useMemo(() => {
		if (checkable) {
			return [
				<>
					<div>
						{title}
						<span style={{ marginLeft: '12px' }}>
							已选择 <i style={{ fontStyle: 'initial', color: '#5790ff' }}>{transfer.length} </i>{' '}
							{ifGetOrg ? '组织' : '人'}
						</span>
					</div>
				</>
			]
		} else {
			return [<></>]
		}
	}, [transfer])
	const children = (
		<div>
			<Form form={form}>
				<Form.Item
					name="search"
					rules={[
						{
							validator: async (_: any, value: string) => {
								if (/[^A-Za-z\d\u4e00-\u9fa5]/.test(value)) {
									throw new Error('请勿输入标点符号、空格、全角字符')
								}
							}
						}
					]}
					style={{ marginBottom: '0' }}
				>
					<Input
						value={searchValue}
						onChange={onChange}
						placeholder={placeholder || '请输入名称查询'}
						prefix={<SearchOutlined />}
					/>
				</Form.Item>
			</Form>

			<Tree
				treeData={newTreeData}
				checkable={checkable}
				autoExpandParent={autoExpandParent}
				onCheck={onCheck}
				onExpand={onExpand}
				checkedKeys={checkedKeys}
				expandedKeys={expandedKeys}
				onSelect={onSelect}
				style={{ padding: '13px' }}
			></Tree>
		</div>
	)

	useEffect(() => {
		setTimeout(() => {
			console.log(prop)
		}, 3000)
	}, [])

	return (
		<div>
			{isChildrenDrawer ? (
				<CompDrawer.Item
					width={width}
					open={myVisible}
					title={checkable ? checkableTitle : title || '标题'}
					onClose={onClose}
					onOk={onDetermine}
				>
					{children}
				</CompDrawer.Item>
			) : (
				<CompDrawer
					getContainer={getContainer}
					width={width}
					title={checkable ? checkableTitle : title || '标题'}
					onClose={onClose}
					open={myVisible}
					footer={true}
					onOk={onDetermine}
				>
					{children}
				</CompDrawer>
			)}
		</div>
	)
}
