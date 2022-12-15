import axios from '../index'
import { dispatchAlert } from './Locations'

export const getRADSettings = store_url => async dispatch => {
	try {
		const { data } = await axios.get('/get_res_settings', {
			params: {
				store_url,
			},
		})

		if (!data?.error) {
			dispatch({
				type: 'GET_RAD_SETTINGS',
				payload: {
					...JSON.parse(data?.data?.settings?.settings),
				},
			})
		} else {
			dispatch({
				type: 'GET_RAD_SETTINGS',
				payload: {},
			})
		}
	} catch (err) {
		console.error(err)
	}
}

export const saveRADSettings = (store_url, settings) => async dispatch => {
	try {
		dispatch(dispatchAlert(false, null, 'loading'))

		const { data } = await axios.post('/save_res_settings', {
			store_url,
			...settings,
		})

		if (!data?.error) {
			dispatch({
				type: 'SET_RAD_SETTINGS',
				payload: settings,
			})
		}

		dispatch(
			dispatchAlert(true, data?.message, !data?.error ? 'success' : 'error')
		)
	} catch (err) {
		console.error(err)
	}
}
