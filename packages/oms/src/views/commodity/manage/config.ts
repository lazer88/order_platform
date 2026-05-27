import { getDictInfo } from '@/utils/common'

const options = await getDictInfo(
	'commodity_status,commodity_data_type,commodity_support_authorization_status,commodity_source,commodity_machine_type,commodity_attribute,commodity_application_dimension,commodity_manual_entry_status',
	false,
	void 0,
	true
)


export const formInputList = (ifGree: boolean, treeData: any, prodOptions: any) => ({
    status: {
        title: '状态',
        widget: 'select',
        // labelWidth: 110,
        placeholder: '请选择状态',
        type: 'string',
        props: {
            allowClear: true,
            options: options?.commodity_status
        }
    },
    modelAllLike: {
        title: '型号',
        type: 'string',
        placeholder: '请输入型号',
        widget: 'input',
        max: 100,
        props: {
            allowClear: true
        }
    },
    codeAllLike: {
        title: '商品编码',
        widget: 'input',
        placeholder: '请输入商品编码',
        type: 'string',
        max: 100,
        props: {
            allowClear: true
        }
    },
    machineTypeList: {
        title: '单机/整机',
        placeholder: '请选择单机/整机',
        labelWidth: 110,
        type: 'array',
        widget: 'select',
        props: {
            allowClear: true,
            mode: 'multiple',
            options: options.commodity_machine_type
        }
    },
    categoryIdList: {
        title: '类目',
        widget: 'cascader',
        type: 'array',
        placeholder: '请选择类目',
        span: 12,
        props: {
            multiple: true,
            options: treeData,
            showSearch: true,
            fieldNames: {
                label: 'name',
                value: 'key',
                children: 'children'
            },
            style: { width: '100%' },
            showCheckedStrategy: 'SHOW_CHILD',
            maxTagCount: 'responsive',
            displayRender: (label: string[]) => label.join('/')
        }
    },
    source: {
        title: '商品来源',
        widget: 'select',
        placeholder: '请选择商品来源',
        type: 'string',
        props: {
            allowClear: true,
            options: options.commodity_source
        },
        hidden: !ifGree
    },
    dataTypeList: {
        title: '中台商品状态',
        placeholder: '请选择中台商品状态',
        labelWidth: 110,
        type: 'array',
        widget: 'select',
        props: {
            allowClear: true,
            mode: 'multiple',
            options: options.commodity_data_type
        },
        hidden: !ifGree
    },
    authorizationStatus: {
        title: '授权状态',
        placeholder: '请选择授权状态',
        labelWidth: 110,
        type: 'number',
        widget: 'select',
        props: {
            allowClear: true,
            options: options.commodity_support_authorization_status
        },
        hidden: ifGree
    },
    attributeList: {
        title: '标品/非标',
        placeholder: '请选择标品/非标',
        labelWidth: 110,
        type: 'array',
        widget: 'select',
        props: {
            allowClear: true,
            mode: 'multiple',
            options: options.commodity_attribute
        }
    },
    applicationDimensionList: {
        title: '应用维度',
        placeholder: '请选择应用维度',
        labelWidth: 110,
        type: 'array',
        widget: 'select',
        props: {
            allowClear: true,
            mode: 'multiple',
            options: options.commodity_application_dimension
        }
    },
    manualEntryStatusList: {
        title: '审批录入状态',
        placeholder: '请选择审批录入状态',
        type: 'array',
        widget: 'select',
        props: {
            allowClear: true,
            mode: 'multiple',
            options: options.commodity_manual_entry_status
        },
        hidden: !ifGree
    },
    productionStateList: {
        title: '生产状态',
        placeholder: '请选择生产状态',
        labelWidth: 110,
        type: 'array',
        widget: 'select',
        props: {
            allowClear: true,
            mode: 'multiple',
            options: prodOptions,
            fieldNames: {
                label: 'batchName',
                value: 'batchCode'
            }
        },
        hidden: !ifGree
    },
    updateByNameAllLike: {
        title: '更新人',
        widget: 'input',
        placeholder: '请输入更新人',
        type: 'string',
        max: 100,
        props: {
            allowClear: true
        }
    },
    time: {
        title: '更新时间',
        type: 'array',
        labelWidth: 110,
        widget: 'dateRange',
        props: {}
        // hidden: `{{formData.status !== 19}}`
    },
    consultationItemCodeAllLike: {
        title: '咨询子单号',
        widget: 'input',
        placeholder: '请输入咨询子单号',
        type: 'string',
        max: 255,
        hidden: !ifGree,
        props: {
            allowClear: true
        }
    }
})
export const middleFormList = (treeData: any, optionsGroup: any) => ({
	brandAllLike: {
		title: '品牌',
		widget: 'input',
		placeholder: '请输入品牌',
		type: 'string',
		max: 20
	},
	modelAllLike: {
		title: '型号',
		placeholder: '请输入型号',
		type: 'string',
		widget: 'input',
		max: 100
	},
	codeAllLike: {
		title: '商品编码',
		widget: 'input',
		placeholder: '请输入商品编码',
		type: 'string',
		max: 100
	},
	time: {
		title: '更新时间',
		type: 'array',
		widget: 'dateRange',
		labelWidth: 80
	},
	dataTypeList: {
		title: '数据状态',
		widget: 'select',
		placeholder: '请选择数据状态',
		type: 'array',
		props: {
			mode: 'multiple',
			options: optionsGroup['commodity_data_type']
		}
	},
	handleStatus: {
		title: '处理状态',
		widget: 'select',
		placeholder: '请选择处理状态',
		type: 'number',
		props: {
			options: optionsGroup['commodity_handle_status']
		}
	},
	categoryIdList: {
		title: '类目',
		widget: 'cascader',
		placeholder: '请选择类目',
		type: 'array',
		cellSpan: 2,
		props: {
			multiple: true,
			options: treeData,
			fieldNames: {
				label: 'name',
				value: 'id',
				children: 'children'
            },
            showSearch: true,
			style: { width: '100%' },
			showCheckedStrategy: 'SHOW_CHILD',
			maxTagCount: 'responsive',
			displayRender: (label: string[]) => label.join('/')
		}
	}
})

export const detailConf = [
	{
		title: '基础参数',
		list: [
			{
				label: '产品系列',
				key: 'series'
			},
			{
				label: '产品型号',
				key: 'model'
			},
			{
				label: '物料代码',
				key: 'code'
			},
			{
				label: '产品大类',
				key: 'categoryBig'
			},
			{
				label: '产品类别',
				key: 'classification'
			},
			{
				label: '产品类型',
				key: 'type'
			},
			{
				label: '品牌',
				key: 'brand'
			},
			{
				label: '产品颜色',
				key: 'color'
			},
			{
				label: '单位',
				key: 'unit'
            },
            {
                label: '采购编码',
                key: 'purchaseCode'
            }
		]
	},
	{
		title: '配套关系',
		table: 'matchingRelationList',
		columns: [
			{
				dataIndex: 'id',
				title: '序号',
				render: (_: number, record: any, index: number) => index + 1
			},
			{
				dataIndex: 'singleMachineCategory',
				title: '类别'
			},
			{
				dataIndex: 'singleCode',
				title: '物料代码'
			},
			{
				dataIndex: 'num',
				title: '配套数量'
			}
		]
	}
]

export const pictureConf = [
	{
		title: '商品主图',
		picture: true
	},
	{
		title: '商品辅图',
		assistPicture: true
	},
	{
		title: '商详图',
		detailPicture: true
	}
]

export const sizeConf = [
	{
		title: '尺寸重量',
		list: [
			{
				label: '净重',
				key: 'netWeight'
			},
			{
				label: '毛重',
				key: 'grossWeight'
			},
			{
				label: '产品尺寸(宽*深*高)',
				key: 'size',
				render: (o: any) => (o.width ? `${o.width} * ${o.depth} * ${o.height}` : '/')
			}
		]
	},
	{
		title: '包装清单',
		list: [
			{
				label: '净重',
				key: 'packageNetWeight'
			},
			{
				label: '毛重',
				key: 'packageGrossWeight'
			},
			{
				label: '装箱清单',
				key: 'packageList'
			},
			{
				label: '包装箱体积',
				key: 'packageVolume'
			},
			{
				label: '包装箱尺寸(宽*深*高)',
				key: 'packageSize',
				render: (o: any) =>
					o.packageWidth ? `${o.packageWidth} * ${o.packageDepth} * ${o.packageHeight}` : '/'
			}
		]
	}
]

export const produceConf = [
	{
		title: '生产信息',
		list: [
			{
				label: '生产状态',
				key: 'productionStateName'
			},
			{
				label: '供货期(天)',
				key: 'deliveryPeriod'
			},
			{
				label: '生产基地',
				key: 'prodBase'
			}
		]
	},
	{
		title: '生产用编码',
		card: [
			{
				label: '生产用编码'
			}
		]
	}
]

export const machineConf = [
	{
		title: '配套关系',
		table: 'matchingRelationList',
		columns: [
			{
				dataIndex: 'singleMachineCategory',
				title: '类别'
			},
			{
				dataIndex: 'singleCode',
				title: '物料代码'
			},
			{
				dataIndex: 'num',
				title: '配套数量'
			}
		]
	},
	{
		title: '配套信息',
		key: 'matchingInfoList',
		list: [
			{
				label: '类别',
				key: 'singleMachineCategory'
			},
			{
				label: '物料代码',
				key: 'code'
			},
			{
				label: '产品型号',
				key: 'model'
			},
			{
				label: '净重',
				key: 'netWeight'
			},
			{
				label: '毛重',
				key: 'grossWeight'
			},
			{
				label: '产品尺寸(宽*深*高)',
				key: 'size',
				render: (o: any) => (o.width ? `${o.width} * ${o.depth} * ${o.height}` : '/')
			},
			{
				label: '包装箱净重',
				key: 'packageNetWeight'
			},
			{
				label: '包装箱毛重',
				key: 'packageGrossWeight'
			},
			{
				label: '装箱清单',
				key: 'packageList'
			},
			{
				label: '包装箱体积',
				key: 'packageVolume'
			},
			{
				label: '包装箱尺寸(宽*深*高)',
				key: 'packageSize',
				render: (o: any) =>
					o.packageWidth ? `${o.packageWidth} * ${o.packageDepth} * ${o.packageHeight}` : '/'
			}
		]
	}
]

export const techConf = [
	{
		title: '技术参数',
		key: 'technicalParam',
		list: [
			{
				label: '产品系列',
				key: 'series'
			},
			{
				label: '产品型号',
				key: 'model'
			},
			{
				label: '物料代码',
				key: 'code'
			}
		],
		mapKey: 'technicalParamColumnList'
	},
	{
		title: '配套机-技术参数',
		key: 'singleTechnicalParamList',
		list: [
			{
				label: '类别',
				key: 'singleMachineCategory'
			},
			{
				label: '物料代码',
				key: 'code'
			},
			{
				label: '产品型号',
				key: 'model'
			}
		],
		mapKey: 'technicalParamColumnList'
	}
]

export const afterSaleConf = [
	{
		title: '售后信息',
		list: [
			{
				label: '包修期',
				key: 'warrantyPeriod'
			},
			{
				label: '是否需要安装',
				key: 'install',
				render: (o: any) => (o.install ? '是' : '否')
			},
			{
				label: '保修卡',
				key: 'warrantyCardUrlList',
				type: 'img'
			}
		]
	}
]

// 审批状态颜色
export const ManualStatusColor: any = {
	审批中: '#503FA6',
	已通过: '#45AF2E',
	已驳回: '#F03C3C',
	待审批: '#F03C3C'
}

// 商品管理
export enum SPECIAL_MANAGE_ERROR_CODE {
	/** 商品属性（标品/非标）未设置 */
	SETTING = 'G2866',
	/** 商品的应用维度未设置 */
	DIMENSION = 'G2899'
}

export const SPECIAL_MANAGE_ERROR_CODE_LIST = [SPECIAL_MANAGE_ERROR_CODE.SETTING, SPECIAL_MANAGE_ERROR_CODE.DIMENSION]

// 应用维度到上下架
export const DIMENSION_TO_GROUNDING_KEY = 'DIMENSION_TO_GROUNDING_KEY'

export const multiSettingConf = (isGree: boolean, settingPer: boolean, dimensionPer: boolean) => [...(isGree && settingPer
    ? [{ title: '标品/非标', key: 'nonstandard' }] : []),... dimensionPer? [{ title: '应用维度', key: 'dimension'}]: []]