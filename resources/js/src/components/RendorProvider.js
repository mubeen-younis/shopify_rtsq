import {getProviderCarriers} from '../Actions/Carrriers'
import {getProviderQuoteSettings} from '../Actions/Providers'
import {Fragment, memo, useEffect, useState} from 'react'
import {useDispatch, useSelector} from 'react-redux'
import {useParams} from 'react-router-dom'
import TabsLayout from '../tabs_layout/tabs'

function FedEx() {
    const [pvdId, setPvdId] = useState(0)
    const {slug, id} = useParams()
    const dispatch = useDispatch()
    const {shopOrigin, installedProviders} = useSelector(state => state.app)

    useEffect(() => {
        if (pvdId !== id) {
            const {route, uuid} = installedProviders.find(ip => ip.uuid === id)
            dispatch(getProviderQuoteSettings(uuid, route, shopOrigin))
            dispatch(getProviderCarriers(shopOrigin, id))
            setPvdId(id)
        }
    }, [dispatch, id, installedProviders, pvdId, shopOrigin])

    return (
        <Fragment>
            <TabsLayout slug={slug} id={id}/>
        </Fragment>
    )
}

export default memo(FedEx)
