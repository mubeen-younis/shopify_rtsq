import React from 'react'
import Service from './Service'

const ups = 'UPS ',
	prefix = 'shopify_UPS_',
	services = [
		{
			label: ups + 'SurePost Less than 1LB',
			index: prefix + 'SurePost_LT_1LB',
			markup: prefix + 'SurePost_LT_1LB_mark',
		},
		{
			label: ups + 'SurePost 1LB or greater',
			index: prefix + 'SurePost_EG_1LB',
			markup: prefix + 'SurePost_EG_1LB_mark',
		},
		{
			label: ups + 'SurePost Bound Printed Matter',
			index: prefix + 'SurePost_Bound_Printed_Matter',
			markup: prefix + 'SurePost_Bound_Printed_Matter_mark',
		},
		{
			label: ups + 'SurePost Media Mail',
			index: prefix + 'SurePost_Media',
			markup: prefix + 'SurePost_Media_mark',
		},
		{
			label: ups + 'Ground with Freight Pricing',
			index: prefix + 'Ground_with_Freight_Pricing',
			markup: prefix + 'Ground_with_Freight_Pricing_mark',
		},
	]

const ContractServices = ({ state, setQuoteSettingsState }) => {
	return (
		<Service
			state={state}
			setQuoteSettingsState={setQuoteSettingsState}
			service_type='Contract'
			services={services}
			selectAll='contract_select_all'
			selectAllText='Select all'
			showTitle={false}
		/>
	)
}

export default ContractServices
