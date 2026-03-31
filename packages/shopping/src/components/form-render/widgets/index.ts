import inlineUpload from './inline-upload'
import uploadBlock from './upload-block'
import uploadFile from './upload-file'
import monthRange from './month-range'
import cascader from './cascader'
import titleBar from './title-bar'
import table from './table'
import password from './password'
import dateRangePlus from './date-range-plus'
import sensitive from './sensitive'
import fileView from '@oms/components/file-view'
import fileSelect from '@oms/components/form-render/widgets/file-select'
import EnhancedTableList from './enhancedTableList'

export default {
	inlineUpload,
	uploadBlock,
	uploadFile,
	monthRange,
	enhancedTableList: EnhancedTableList,
	cascader,
	titleBar,
	table,
	password,
	dateRangePlus,
	sensitive,
	title: titleBar,
	fileView,
	fileSelect
}
