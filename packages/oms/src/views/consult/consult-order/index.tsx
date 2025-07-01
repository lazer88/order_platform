import Futures from './futures'
import modules from './index.module.scss'
export default function index() {
	return (
		<div className={modules.consultPage}>
			<Futures></Futures>
		</div>
	)
}
