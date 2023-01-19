import { useCallback, useEffect } from 'react'
import { Stack, Checkbox } from '@shopify/polaris'

const Service = ({ services, service_type, selectAll, state, setQuoteSettingsState }) => {
	useEffect(() => {
		setQuoteSettingsState(prevState => {
			const servicesInitialState = {},
				type = service_type.toLowerCase()

			for (let s of services) servicesInitialState[s.index] = false

			if (prevState.services) {
				return {
					...prevState,
					services: {
						...prevState?.services,
						[type]: {
							...servicesInitialState,
							...prevState?.services[type],
						},
					},
				}
			}
			return {
				...prevState,
				services: {
					[type]: servicesInitialState,
				},
			}
		})
	}, [service_type, services, setQuoteSettingsState])

	const handleStateChange = useCallback(
		(name, val) => {
			const type = service_type.toLowerCase()

			const allChecks = services
				.filter(srvc => srvc.index !== name)
				.map(s => state?.services?.[type]?.[s.index])
				.every(s => s)

			allChecks && val
				? setQuoteSettingsState(prevState => ({
						...prevState,
						[selectAll]: true,
				  }))
				: setQuoteSettingsState(prevState => ({
						...prevState,
						[selectAll]: false,
				  }))

			setQuoteSettingsState(prevState => ({
				...prevState,
				services: {
					...prevState?.services,
					[type]: {
						...prevState?.services[type],
						[name]: val,
					},
				},
			}))
		},
		[selectAll, service_type, services, setQuoteSettingsState, state]
	)

	const servicesMarkup = useCallback(() => {
		return services.map(({ label, index }) => (
			<Stack key={label}>
				<Stack.Item fill>{label}</Stack.Item>
				<Checkbox
					checked={
						state?.services?.[service_type.toLowerCase()]?.[index] || false
					}
					onChange={checked => handleStateChange(index, checked)}
				/>
			</Stack>
		))
	}, [handleStateChange, service_type, services, state.services])

	const selectAllServices = useCallback(
		checked => {
			setQuoteSettingsState(prevState => ({
				...prevState,
				[selectAll]: checked,
			}))

			services.map(service =>
				setQuoteSettingsState(prevState => ({
					...prevState,
					services: {
						...prevState?.services,
						[service_type.toLowerCase()]: {
							...prevState?.services[service_type.toLowerCase()],
							[service.index]: checked,
						},
					},
				}))
			)
		},
		[selectAll, service_type, services, setQuoteSettingsState]
	)

	return (
		<>
			<Stack vertical>
				<Stack distribution='center'>
					<p>{service_type} services</p>
				</Stack>

				<Stack>
					<Stack.Item fill>
						<label className='Polaris-Label__Text'>Select all</label>
					</Stack.Item>
					<Checkbox
						checked={state[selectAll]}
						onChange={checked => {
							selectAllServices(checked)
						}}
					/>
				</Stack>

				{servicesMarkup()}
			</Stack>
		</>
	)
}

export default Service
