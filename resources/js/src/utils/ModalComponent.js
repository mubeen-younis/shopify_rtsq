import { useSelector, useDispatch } from 'react-redux'
import { Modal } from '@shopify/polaris'
import { toggleModalDisplay } from '../Actions/Locations'

const ModalComponent = props => {
	const { modal } = useSelector(state => state.app)
	const dispatch = useDispatch()

	return (
		<Modal
			open={modal.open && modal.type === props.type}
			onClose={() => dispatch(toggleModalDisplay(false, ''))}
			{...props}
		>
			{props.children}
		</Modal>
	)
}

export default ModalComponent
