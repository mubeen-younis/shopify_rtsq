import Service from './Service'

const services = [
	{ label: 'FedEx Ground', index: 'FEDEX_GROUND' },
	{ label: 'FedEx Ground Home Delivery', index: 'GROUND_HOME_DELIVERY' },
	{ label: 'FedEx Priority Overnight', index: 'PRIORITY_OVERNIGHT' },
	{ label: 'FedEx Standard Overnight', index: 'STANDARD_OVERNIGHT' },
	{ label: 'FedEx 2 Day AM', index: 'FEDEX_2_DAY_AM' },
	{ label: 'FedEx 2 Day', index: 'FEDEX_2_DAY' },
	{ label: 'FedEx Express Saver', index: 'FEDEX_EXPRESS_SAVER' },
	{ label: 'FedEx International Priority', index: 'INTERNATIONAL_PRIORITY' },
	{ label: 'FedEx International Economy', index: 'INTERNATIONAL_ECONOMY' },
]

const Fedex = ({ state, setQuoteSettingsState }) => (
	<Service
		services={services}
		service_type='FedEx'
		selectAll='fedex_select_all'
		state={state}
		setQuoteSettingsState={setQuoteSettingsState}
	/>
)

export default Fedex
