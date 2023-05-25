import React, { useCallback } from 'react'
import { FormLayout, Stack, TextField, Heading, Select } from '@shopify/polaris'

const domestic_services = [
		{
			label: 'Next Day Air discount (%)',
			index: '01_p',
			value: '42.0',
		},
		{
			label: 'Next Day Air Saver discount (%)',
			index: '13_p',
			value: '42.0',
		},
		{
			label: '2nd Day Air discount (%)',
			index: '02_p',
			value: '42.0',
		},
		{
			label: '3 Day Select discount (%)',
			index: '12_p',
			value: '30.0',
		},
		{
			label: '3 Day Select minimum ($)',
			index: '12_c',
			value: '10.63',
		},
		{
			label: 'Ground discount (%)',
			index: '03_p',
			value: '10.0',
		},
		{
			label: 'Ground minimum ($)',
			index: '03_c',
			value: '7.57',
		},
	],
	international_services = [
		{
			label: 'Worldwide Express discount (%)',
			index: '07_p',
			value: '46.0',
		},
		{
			label: 'Worldwide Saver discount (%)',
			index: '65_p',
			value: '46.0',
		},
		{
			label: 'World Expedited discount (%)',
			index: '08_p',
			value: '46.0',
		},
		{
			label: 'Standard to Canada discount (%)',
			index: '11_p',
			value: '13.0',
		},
		{
			label: 'Standard to Canada minimum ($)',
			index: '11_c',
			value: '19.96',
		},
	]

const options = [
	{ label: 'Basic', value: '1' },
	{ label: 'Shopify', value: '2' },
	{ label: 'Advanced', value: '3' },
]

const ShopifyShipping = ({ state, handleChange }) => {
	const handleStateChange = useCallback(
		(index, value, service_type) => {
			handleChange(prevState => ({
				...prevState,
				discounts: {
					...prevState.discounts,
					[service_type]: {
						...prevState?.discounts?.[service_type],
						[index]: value,
					},
				},
			}))
		},
		[handleChange]
	)

	return (
		<FormLayout>
			<Select
				label='Shopify plan'
				options={options}
				value={state.shopify_plan || options[0].value}
				onChange={opt =>
					handleChange(prevState => ({
						...prevState,
						shopify_plan: opt,
					}))
				}
			/>

			<Stack distribution='fillEvenly'>
				<Stack.Item>
					<FormLayout>
						<Stack alignment='center' distribution='equalSpacing'>
							<Heading element='h2'>Domestic Services:</Heading>
						</Stack>

						{domestic_services.map(ds => (
							<Stack
								alignment='center'
								distribution='equalSpacing'>
								<Stack.Item>{ds.label}</Stack.Item>
								<Stack.Item>
									<TextField
										type='number'
										step='0.01'
										value={
											state?.discounts
												?.domestic_services?.[
												ds.index
											] || ds.value
										}
										onChange={value =>
											handleStateChange(
												ds.index,
												value,
												'domestic_services'
											)
										}
									/>
								</Stack.Item>
							</Stack>
						))}
					</FormLayout>
				</Stack.Item>

				<Stack.Item>
					<FormLayout>
						<Stack alignment='center' distribution='equalSpacing'>
							<Heading element='h2'>
								International Services:
							</Heading>
						</Stack>

						{international_services.map(is => (
							<Stack
								alignment='center'
								distribution='equalSpacing'>
								<Stack.Item>{is.label}</Stack.Item>
								<Stack.Item>
									<TextField
										type='number'
										step='0.01'
										value={
											state?.discounts
												?.international_services?.[
												is.index
											] || is.value
										}
										onChange={value =>
											handleStateChange(
												is.index,
												value,
												'international_services'
											)
										}
									/>
								</Stack.Item>
							</Stack>
						))}
					</FormLayout>
				</Stack.Item>
			</Stack>
		</FormLayout>
	)
}

export default ShopifyShipping
