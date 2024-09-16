import { useState, useCallback, memo, Fragment, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
	Form,
	FormLayout,
	TextField,
	Thumbnail,
	Button,
	Spinner,
	Banner,
	Select,
    Modal,
    Loading,
} from '@shopify/polaris'
import PageSkeleton from "../../PageSkeleton";
import "../provider.css";
import { saveProviderConnectionSettings } from './../../../Actions/Providers'
import { dispatchAlert } from './../../../Actions/Locations'
import useSubmit from './../../../Hooks/useSubmit'
import ModalComponent from '../../../utils/ModalComponent'

const hub_id_options = [
	'Select',
	'5185 (Allentown)',
	'5303 (Atlanta)',
	'5281 (Charlotte)',
	'5929 (Chino)',
	'5751 (Dallas)',
	'5802 (Denver)',
	'5481 (Detroit)',
	'5087 (Edison)',
	'5431 (Grove city)',
	'5771 (Houston)',
	'5436 (Groveport Ohio)',
	'5902 (Los Angeles)',
	'5465 (Indianapolis)',
	'5648 (Kansas City)',
	'5254 (Martinsburg)',
	'5379 (Memphis)',
	'5552 (Minneapolis)',
	'5531 (New Berlin)',
	'5110 (Newburgh)',
	'5015 (Northborough)',
	'5327 (Orlando)',
	'5194 (Philadelphia)',
	'5854 (Phoenix)',
	'5150 (Pittsburgh)',
	'5958 (Sacramento)',
	'5843 (Salt Lake City)',
	'5983 (Seattle)',
	'5631 (St. Louis)',
	'5893 (Reno)',
]

function ConnectionSettinngs() {
	const [settingsState, setSettingsState] = useState({
		nickname: '',
		account_number: '',
		meter_number: '',
		password: '',
		authentication_key: '',
		hub_id: '',
	})
	const [loaderId, setLoaderId] = useState()

	const dispatch = useDispatch()
	const { connectionSettings, providerRoute, alertMessageType } = useSelector(
		state => state.app
	)
	const submitHandler = useSubmit()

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


        <ModalComponent
        title="Connect Provider"
        primaryAction={{
            content: "Save Settings",
            onAction: () => {
                setLoaderId("fxsm_save");
                handleSubmit(null);
            },
            loading:
                alertMessageType === "loading" &&
                loaderId === "fxsm_save",
            disabled:
                alertMessageType === "loading" &&
                loaderId === "fxsm_save",
        }}
        secondaryActions={[
            {
                content: "Test Connection",
                onAction: () => {
                    setLoaderId("fxsm_test");
                    handleSubmit(1);
                },
                loading:
                    alertMessageType === "loading" &&
                    loaderId === "fxsm_test",
                disabled:
                    alertMessageType === "loading" &&
                    loaderId === "fxsm_test",
            },
        ]}
        large={true}
        type="PROVIDER_MODAL"
        onClose={() => dispatch(toggleModalDisplay(false, ""))}
    >

<Modal.Section>

		<Fragment>
			<Banner status='info'>
				<b>Note!</b> You must have a Fedex account to use this application.
				If you do not have one, contact FedEx at 800-463-3339 or{' '}
				<a
					href='http://www.fedex.com/us/oadr/'
					target='_blank'
					rel='noreferrer'>
					register online
				</a>
				.
			</Banner>
			<br />
			<div className={'row align-items-center mt-3'}>
				<div className="logo_margin">
					<Thumbnail
						source='../../images/fedex-small.png'
						alt='FedEx Small'
						size='large'
					/>
				</div>
				{/* <div className={'col-xl-11 text-left'}>
					<span className='Polaris-TextStyle--variationStrong'>
						Fedex Small
					</span>
				</div> */}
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

					<TextField
						value={settingsState.meter_number}
						onChange={value =>
							setSettingsState({
								...settingsState,
								meter_number: value,
							})
						}
						label='Meter number'
						type='text'
						requiredIndicator
					/>

					<FormLayout.Group>
						<TextField
							label='Password'
							type='password'
							value={settingsState.password}
							requiredIndicator
							onChange={value =>
								setSettingsState({
									...settingsState,
									password: value,
								})
							}
						/>

						<TextField
							label='Authentication key'
							type='text'
							value={settingsState.authentication_key}
							requiredIndicator
							onChange={value =>
								setSettingsState({
									...settingsState,
									authentication_key: value,
								})
							}
						/>
					</FormLayout.Group>

					<FormLayout.Group>
						<Select
							label='Hub ID'
							options={hub_id_options}
							value={settingsState.hub_id}
							onChange={value =>
								setSettingsState({ ...settingsState, hub_id: value })
							}
						/>
					</FormLayout.Group>

					{/* <FormLayout.Group>
						<div
							style={{
								display: 'flex',
								justifyContent: 'flex-end',
								alignItems: 'center',
								marginTop: '5px',
							}}>
							<Button
								primary
								id='fx_test'
								onClick={() => {
									setLoaderId('fx_test')
									handleSubmit(1)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'fx_test'
								}>
								Test Connection
							</Button>
							<span style={{ display: 'inline-block', width: '5px' }}>
								{' '}
							</span>
							<Button
								primary
								id='fx_save'
								onClick={() => {
									setLoaderId('fx_save')
									handleSubmit(null)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'fx_save'
								}>
								Save Settings
							</Button>
						</div>
					</FormLayout.Group> */}
				</FormLayout>
			</Form>
		</Fragment>
        </Modal.Section>
        </ModalComponent>
	) : (
        <PageSkeleton>
            <Loading />
            </PageSkeleton>
    );


    // (
	// 	<div className="spinner">
	// 		<Spinner />
	// 	</div>
	// )
}

export default memo(ConnectionSettinngs)
