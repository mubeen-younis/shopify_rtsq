import { useState, useCallback, memo, Fragment, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
	Form,
	FormLayout,
	TextField,
	Banner,
	Button,
	Thumbnail,
	Spinner,
	// Select,
} from '@shopify/polaris'
import { saveProviderConnectionSettings } from './../../../Actions/Providers'
import { dispatchAlert } from './../../../Actions/Locations'
import useSubmit from './../../../Hooks/useSubmit'
import ShopifyShipping from './ShopifyShipping'

const shopifyShippingInitialState = {
	discounts: {
		domestic_services: {
			'01_p': '42.0',
			'13_p': '42.0',
			'02_p': '42.0',
			'12_p': '30.0',
			'12_c': '10.63',
			'03_p': '10.0',
			'03_c': '7.57',
		},
		international_services: {
			'07_p': '46.0',
			'65_p': '46.0',
			'08_p': '46.0',
			'11_p': '13.0',
			'11_c': '19.96',
		},
	},
	shopify_plan: '1',
}

function ConnectionSettinngs() {
	const [/* sourceOfUpsRates */, setSourceOfUpsRates] = useState('1')
	const [settingsState, setSettingsState] = useState({
		nickname: '',
		account_number: '',
		username: '',
		password: '',
		api_access_key: '',
	})
	const [shopifyShipping, setShopifyShipping] = useState(
		shopifyShippingInitialState
	)
	const [loaderId, setLoaderId] = useState('')
	const [formType, setFormType] = useState(1)
	const submitHandler = useSubmit()

	const dispatch = useDispatch()
	const { connectionSettings, providerRoute, alertMessageType, shopOrigin } =
		useSelector(state => state.app)

	useEffect(() => {
		if (connectionSettings) {
			setSettingsState(prevState => ({
				...prevState,
				...connectionSettings,
			}))
			setShopifyShipping(prevState => ({
				...prevState,
				...connectionSettings,
			}))
			setFormType(connectionSettings.rate_source || 1)
			setSourceOfUpsRates(
				connectionSettings.rate_source + ''.toString() || '1'
			)
		}
	}, [connectionSettings])

	const saveShopifyShippingSettings = useCallback(() => {
		dispatch(
			saveProviderConnectionSettings(
				{
					...settingsState,
					...connectionSettings,
					...shopifyShipping,
					rate_source: 2,
					installed_provider_id: providerRoute.installed_provider_id,
					action: 'edit_provider',
					store_url: shopOrigin,
					provider_id: providerRoute.id,
				},
				providerRoute?.route
			)
		)
	}, [
		connectionSettings,
		dispatch,
		providerRoute.id,
		providerRoute.installed_provider_id,
		providerRoute?.route,
		settingsState,
		shopOrigin,
		shopifyShipping,
	])

	const handleSubmit = useCallback(
		testType => {
			if (formType === 1) {
				const { settings, error, message } = submitHandler(
					settingsState,
					testType
				)

				if (error) {
					dispatch(dispatchAlert(true, message, 'error'))

					setTimeout(() => {
						dispatch(dispatchAlert(false, message, 'error'))
					}, 3000)
					return
				}

				dispatch(
					saveProviderConnectionSettings(
						{
							...shopifyShipping,
							...connectionSettings,
							...settings,
							rate_source: 1,
						},
						providerRoute?.route
					)
				)
			} else if (formType === 2) {
				saveShopifyShippingSettings()
			}
		},
		[
			formType,
			submitHandler,
			settingsState,
			dispatch,
			shopifyShipping,
			connectionSettings,
			providerRoute?.route,
			saveShopifyShippingSettings,
		]
	)

	const restoreShopifySValues = useCallback(() => {
		setShopifyShipping(prevState => ({
			...shopifyShippingInitialState,
			shopify_plan: prevState.shopify_plan,
		}))
	}, [])

	return connectionSettings ? (
		<Fragment>
			<Banner status='info'>
				<b>Note! </b>
				{formType === 1 ? (
					<>
						You must have a UPS Small account to use this
						application. If you do not have one contact UPS at
						800-742-5877 or{' '}
						<a
							href='www.ups.com/one-to-one/login'
							target='_blank'
							rel='noreferrer'>
							register online.
						</a>
					</>
				) : (
					<>
						You must have a UPS account or be using UPS through
						Shopify Shipping to use this app.
					</>
				)}
			</Banner>
			<br />
			<div className={'row align-items-center mt-3'}>
				<div
					style={{
						marginLeft: '2rem',
					}}>
					<Thumbnail
						source='../../images/ups-small.png'
						alt='UPS Small'
						size='large'
					/>
				</div>
			</div>
			<br />
			<Form onSubmit={handleSubmit}>
				<FormLayout>
					{/* <Select
						label='Source of UPS rates'
						value={sourceOfUpsRates}
						options={[
							{
								label: 'Use my UPS account',
								value: '1',
							},
							{
								label: 'Use Shopify Shipping ',
								value: '2',
							},
						]}
						onChange={value => {
							setSourceOfUpsRates(value)
							setFormType(+value)
						}}
						style={selectStyles}
					/>
					<br /> */}

					{formType === 1 && (
						<>
							<FormLayout>
								<TextField
									value={settingsState.nickname}
									onChange={value =>
										setSettingsState({
											...settingsState,
											nickname: value,
										})
									}
									label='Nickname'
									type='text'
									requiredIndicator
								/>

								<TextField
									value={settingsState.account_number}
									onChange={value =>
										setSettingsState({
											...settingsState,
											account_number: value,
										})
									}
									label='Account number'
									type='text'
									requiredIndicator
								/>

								<FormLayout.Group condensed>
									<TextField
										value={settingsState.username}
										onChange={value =>
											setSettingsState({
												...settingsState,
												username: value,
											})
										}
										label='Username'
										type='text'
										requiredIndicator
									/>

									<TextField
										value={settingsState.password}
										onChange={value =>
											setSettingsState({
												...settingsState,
												password: value,
											})
										}
										label='Password'
										type='password'
										requiredIndicator
									/>
								</FormLayout.Group>

								<TextField
									value={settingsState.api_access_key}
									onChange={value =>
										setSettingsState({
											...settingsState,
											api_access_key: value,
										})
									}
									label='API access key'
									type='text'
									requiredIndicator
								/>
							</FormLayout>
						</>
					)}

					{formType === 2 && (
						<Fragment>
							<ShopifyShipping
								state={shopifyShipping}
								handleChange={setShopifyShipping}
							/>
						</Fragment>
					)}

					<FormLayout.Group>
						<div
							style={{
								display: 'flex',
								justifyContent: 'flex-end',
								alignItems: 'center',
								marginTop: '5px',
							}}>
							{formType === 1 ? (
								<Button
									primary
									id='ups_test'
									onClick={() => {
										setLoaderId('ups_test')
										handleSubmit(1)
									}}
									loading={
										alertMessageType === 'loading' &&
										loaderId === 'ups_test'
									}>
									Test Connection
								</Button>
							) : (
								<Button
									primary
									id='ups_default'
									onClick={() => {
										setLoaderId('ups_default')
										restoreShopifySValues()
									}}
									loading={
										alertMessageType === 'loading' &&
										loaderId === 'ups_default'
									}>
									Restore shopify discounts
								</Button>
							)}

							<span
								style={{
									display: 'inline-block',
									width: '5px',
								}}>
								{' '}
							</span>
							<Button
								primary
								id='cdn_save'
								onClick={() => {
									setLoaderId('ups_save')
									handleSubmit(null)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'ups_save'
								}>
								Save Settings
							</Button>
						</div>
					</FormLayout.Group>
				</FormLayout>
			</Form>
		</Fragment>
	) : (
		<div style={{ textAlign: 'center' }}>
			<Spinner />
		</div>
	)
}

/* const selectStyles = {
	marginBottom: '20px !important',
} */

export default memo(ConnectionSettinngs)
