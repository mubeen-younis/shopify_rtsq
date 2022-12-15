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
} from '@shopify/polaris'
import { saveProviderConnectionSettings } from './../../../Actions/Providers'
import { dispatchAlert } from './../../../Actions/Locations'
import useSubmit from './../../../Hooks/useSubmit'

function ConnectionSettinngs() {
	const [settingsState, setSettingsState] = useState({
		nickname: '',
		customer_id: '',
		username: '',
		password: '',
	})
	const [loaderId, setLoaderId] = useState()
	const submitHandler = useSubmit()

	const dispatch = useDispatch()
	const { connectionSettings, providerRoute, alertMessageType } = useSelector(
		state => state.app
	)

	useEffect(() => {
		if (connectionSettings) {
			setSettingsState(prevState => ({ ...prevState, ...connectionSettings }))
		}
	}, [connectionSettings])

	const handleSubmit = useCallback(
		testType => {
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

			dispatch(saveProviderConnectionSettings(settings, providerRoute?.route))
		},
		[submitHandler, settingsState, dispatch, providerRoute?.route]
	)

	return connectionSettings ? (
		<Fragment>
			<Banner status='info'>
				<b>Note!</b> You must have a freight enabled Redhawk account to use
				this application. If you do not have one, fill this form to{' '}
				<a
					href='https://redhawk.app/TL3/Account/Register'
					target='_blank'
					rel='noreferrer'>
					register online.
				</a>
				.
			</Banner>
			<br />
			<div className={'row align-items-center mt-3'}>
				<div style={{ marginLeft: '2rem' }}>
					<Thumbnail
						source='../../images/redhawk.png'
						alt='Redhawk'
						size='large'
					/>
				</div>
			</div>
			<br />
			<Form onSubmit={handleSubmit}>
				<FormLayout>
					<TextField
						value={settingsState.nickname}
						onChange={value =>
							setSettingsState({ ...settingsState, nickname: value })
						}
						label='Nickname'
						type='text'
						requiredIndicator
					/>

					<TextField
						value={settingsState.customer_id}
						onChange={value =>
							setSettingsState({
								...settingsState,
								customer_id: value,
							})
						}
						label='Customer ID'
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

					<FormLayout.Group>
						<div
							style={{
								display: 'flex',
								justifyContent: 'flex-end',
								alignItems: 'center',
								marginTop: '5px',
							}}>
							<Button
								primary
								id='cdn_test'
								onClick={() => {
									setLoaderId('cdn_test')
									handleSubmit(1)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'cdn_test'
								}>
								Test Connection
							</Button>
							<span style={{ display: 'inline-block', width: '5px' }}>
								{' '}
							</span>
							<Button
								primary
								id='cdn_save'
								onClick={() => {
									setLoaderId('cdn_save')
									handleSubmit(null)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'cdn_save'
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

export default memo(ConnectionSettinngs)
