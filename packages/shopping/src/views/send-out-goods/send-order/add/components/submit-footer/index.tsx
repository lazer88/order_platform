import FormRender, { FormInstance } from '@/components/form-render'
import { BASE_PATH, toPath, stripPath } from '@/const'
import style from './style.module.scss'
import { addSchema2 } from '../../config'
import { RefObject } from '@shared/deps/react'
import { ICommodityInfo, IMount } from '../../interface'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { toPrice } from '@/utils'
import { Button } from '@shared/deps/antd'
import { useNavigate } from 'react-router-dom'

interface IProps {
	refs: RefObject<FormInstance>
	mount: IMount
	submit: () => void
	submitLoading: boolean
	commodityInfo: ICommodityInfo
}

const SubmitFooter: React.FC<IProps> = ({ refs, mount, submit, submitLoading, commodityInfo }) => {
	const navigate = useNavigate()
	return (
		<div className={style['submit-bottom']}>
			<div className={style['submit-content']}>
				<div style={{ minWidth: 400 }}>
					<FormRender ref={refs} schema={addSchema2} className={style.form} />
				</div>
				<div className={style['price-layout']}>
					<div>
						<span>
							共<span className={style.num}>{mount.rows}</span>项
						</span>
						<span style={{ marginLeft: 8 }}>
							共<span className={style.num}>{mount.nums}</span>件
						</span>
					</div>

					{!commodityInfo.isOperate && (
						<div className={style.price}>
							<span>
								需支付总金额
								<span className={style.money}>
									￥
									{mount.payableAmount === '暂无'
										? '暂无'
										: mount.payableAmount === null
										? '--.--'
										: toPrice(Number(mount.payableAmount))}
								</span>
								元
							</span>
							{mount.isLastPayNode === false && (
								<span className={style.tip}>
									<ExclamationCircleOutlined style={{ color: '#FF0000', marginRight: '4px' }} />
									未付金额在后续环节支付
								</span>
							)}
						</div>
					)}

					<div style={{ marginLeft: 64 }}>
						<Button ghost type="primary" onClick={() => navigate(toPath('/send-out-goods/send-order'))}>
							取消
						</Button>
						<Button
							type="primary"
							loading={submitLoading}
							onClick={submit}
							style={{ width: '120px', marginLeft: 16 }}
						>
							提交
						</Button>
					</div>
				</div>
			</div>
		</div>
	)
}

export default SubmitFooter
