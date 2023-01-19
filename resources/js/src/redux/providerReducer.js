import types from '../redux/types'

const initialState = {
	providers: null,
	installedProviders: null,
	connectionSettings: null,
	quoteSettings: null,
}

const reducer = (state = initialState, action) => {
	switch (action.type) {
		case types.SET_LOADING: {
			return {
				...state,
				loading: action.payload,
			}
		}

		case types.GET_PROVIDERS: {
			return {
				...state,
				providers: action.payload,
			}
		}

		case types.GET_INSTALLED_PROVIDERS: {
			return {
				...state,
				installedProviders: action.payload,
			}
		}

		default:
			return state
	}
}

export default reducer
