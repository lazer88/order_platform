import CompDrawer from '@/components/drawer'
import React, { useEffect, useRef } from '@shared/deps/react'
import FormRender, { FormInstance, Schema } from '@/components/form-render'

interface FCP {
	options: object[]
	data: { id: number; categoryPathName: string; model: string; code: string; attribute: number }
	onClose: () => void
	onSubmit: Function
}



const Index: React.FC<FCP> = ({ options, data, onClose, onSubmit }) => {
	const { id, categoryPathName, model, code, attribute } = data
	const form = useRef<FormInstance>(null)
    const schema: Schema = {
        type: 'object',
        displayType: 'row',
        labelCol: 5,
        fieldCol: 19,
        properties: {
            categoryPathName: {
                type: 'string',
                title: '商品类目',
                readOnly: true
            },
            model: {
                type: 'string',
                title: '商品型号',
                readOnly: true
            },
            code: {
                type: 'string',
                title: '商品编码',
                readOnly: true
            },
            attribute: {
                type: 'number',
                title: '属性',
                widget: 'select',
                placeholder: '请选择属性',
                required: true,
                props: {
                    options: []
                }
            }
        }
    }
	const handleSubmit = () => {
		form.current?.validateFields().then(({ attribute }) => {
			onSubmit({ id, attribute })
		})
	}

	const init = () => {
		if (form.current) {
			const { setSchemaByPath, setValues } = form.current
			setSchemaByPath('attribute', {
				props: { options }
			})
			setValues({
				id,
				categoryPathName: categoryPathName || '--',
				model: model || '--',
				code: code || '--',
				attribute: attribute?.toString()
			})
		} else {
			setTimeout(() => {
				init()
			})
		}
	}

	useEffect(() => {
		init()
	}, [id])
	return (
		<CompDrawer open={true} title="设置" onClose={onClose} onOk={handleSubmit}>
			<FormRender ref={form} schema={schema} />
		</CompDrawer>
	)
}

export default Index
