import {Toast} from '@shopify/polaris'
import {memo} from 'react'
import {useDispatch, useSelector} from 'react-redux'
import {dispatchAlert} from '../Actions/Locations'

function Toaster() {
    const {alertMessage, showAlertMessage, alertMessageType} = useSelector(
        state => state.app
    )
    const dispatch = useDispatch()

    return showAlertMessage ? (
        <div style={{height: '250px'}}>
            <Toast
                content={alertMessage}
                error={alertMessageType === 'error'}
                onDismiss={() => dispatch(dispatchAlert(false, alertMessage, alertMessageType))}
                duration={3000}
            />
        </div>
    ) : null
}

export default memo(Toaster)
