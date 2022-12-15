import { dispatchAlert } from './Locations'
import axios from '../index'

export const getProviderCarriers =
	(store_url, installed_provider_id) => async dispatch => {
		try {
			dispatch({
				type: 'GET_CARRIERS_AND_INSTALLED_CARRIERS',
				payload: {
					carriers: null,
					installed_carriers: null,
				},
			})

			const { data } = await axios.get('get_prov_car_and_ins_car', {
				params: {
					store_url,
					installed_provider_id,
				},
			})

			if (!data.error) {
				dispatch({
					type: 'GET_CARRIERS_AND_INSTALLED_CARRIERS',
					payload: data.data,
				})
			}
		} catch (err) {
			console.error(err)
			dispatch({
				type: 'GET_CARRIERS_AND_INSTALLED_CARRIERS',
				payload: {
					carriers: [],
					installed_carriers: [],
				},
			})
		}
	}

export const saveEnabledProviders =
	(route, installed_provider_id, enabled_carriers, store_url) =>
	async dispatch => {
		try {
			dispatch(dispatchAlert(false, null, 'loading'))

			const { data } = await axios.post(`save_enabled_carriers/${route}`, {
				installed_provider_id,
				enabled_carriers,
				store_url,
			})

			if (!data.error) {
				dispatch({
					type: 'UPDATE_INSTALLED_CARRIERS',
					payload: enabled_carriers,
				})
			}

			dispatch(
				dispatchAlert(true, data.message, data.error ? 'error' : 'success')
			)
		} catch (err) {
			console.error(err)
		}
	}
