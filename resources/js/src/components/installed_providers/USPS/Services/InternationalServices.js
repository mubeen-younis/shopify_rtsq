import Service from './Service'

const usps = 'USPS ',
	services = [
		{
			label: usps + 'Priority Mail International Express',
			index: 'Priority_Mail_International_Express',
			markup: 'Priority_Mail_International_Express_INT_mark',
		},
		{
			label: usps + 'Priority Mail International',
			index: 'Priority_Mail_International',
			markup: 'Priority_Mail_International_INT_mark',
		},
		{
			label: usps + 'Priority Mail International Flat Rate Box*',
			index: 'Priority_Mail_International_Flat_Rate_Box',
			markup: 'Priority_Mail_International_Flat_Rate_Box_INT_mark',
		},
		{
			label: usps + 'First-Class Package International Service',
			index: 'First-Class_Package_International_Service',
			markup: 'Class_Package_International_Service_INT_mark',
		},
	]

const InternationalServices = ({ state, setQuoteSettingsState }) => (
	<Service
		state={state}
		setQuoteSettingsState={setQuoteSettingsState}
		selectAll='international_select_all'
		service_type='International'
		services={services}
		selectAllText='All International Service Levels'
	/>
)

export default InternationalServices
