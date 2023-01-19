import Service from './Service'

const services = [
	{ label: 'Purolator Express 9 AM', index: 'PUR_PurolatorExpress9AM' },
	{
		label: 'Purolator Express 10:30 AM',
		index: 'PUR_PurolatorExpress10:30AM',
	},
	{ label: 'Purolator Express', index: 'PUR_PurolatorExpress' },
	{ label: 'Purolator Ground', index: 'PUR_Ground' },
]

const Purolator = ({ state, setQuoteSettingsState }) => (
	<Service
		services={services}
		service_type='Purolator'
		selectAll='purolator_select_all'
		state={state}
		setQuoteSettingsState={setQuoteSettingsState}
	/>
)

export default Purolator
