import Service from './Service'

const fedex = 'FedEx ',
	services = [
		{
			label: fedex + 'Home Delivery',
			index: 'GROUND_HOME_DELIVERY',
			markup: 'GROUND_HOME_DELIVERY_mark',
		},
		{
			label: fedex + 'Date Certain Home Delivery',
			index: 'HOME_DELIVERY_DATE_CERTAIN',
			markup: 'HOME_DELIVERY_DATE_CERTAIN_mark',
		},
		{
			label: fedex + 'Evening Home Delivery',
			index: 'HOME_DELIVERY_EVENING',
			markup: 'HOME_DELIVERY_EVENING_mark',
		},
		{
			label: fedex + 'Appointment Home Delivery',
			index: 'HOME_DELIVERY_APPOINTMENT',
			markup: 'HOME_DELIVERY_APPOINTMENT_mark',
		},
		{ label: fedex + 'Ground', index: 'FEDEX_GROUND', markup: 'FEDEX_GROUND_mark' },
		{
			label: fedex + 'Express Saver',
			index: 'FEDEX_EXPRESS_SAVER',
			markup: 'FEDEX_EXPRESS_SAVER_mark',
		},
		{ label: fedex + '2 Day', index: 'FEDEX_2_DAY', markup: 'FEDEX_2_DAY_mark' },
		{
			label: fedex + '2 Day AM',
			index: 'FEDEX_2_DAY_AM',
			markup: 'FEDEX_2_DAY_AM_mark',
		},
		{
			label: fedex + 'Standard Overnight',
			index: 'STANDARD_OVERNIGHT',
			markup: 'STANDARD_OVERNIGHT_mark',
		},
		{
			label: fedex + 'Priority Overnight',
			index: 'PRIORITY_OVERNIGHT',
			markup: 'PRIORITY_OVERNIGHT_mark',
		},
		{
			label: fedex + 'First Overnight',
			index: 'FIRST_OVERNIGHT',
			markup: 'FIRST_OVERNIGHT_mark',
		},
		{ label: fedex + 'SmartPost', index: 'SMART_POST', markup: 'SMART_POST_mark' },
	]

const DomesticServices = ({ state, setQuoteSettingsState }) => (
	<Service
		state={state}
		setQuoteSettingsState={setQuoteSettingsState}
		service_type='Domestic'
		services={services}
		selectAll='domestic_select_all'
	/>
)

export default DomesticServices
