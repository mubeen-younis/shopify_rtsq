import { useState, useCallback, memo, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Form,
    FormLayout,
    TextField,
    Thumbnail,
    Button,
    Spinner,
    Banner,
    Modal,
    Loading,
} from "@shopify/polaris";
import "../provider.css";
import PageSkeleton from "../../PageSkeleton";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        account_number: "",
        account_number_postal_code: "",
        third_party_account_number: "",
        username: "",
        password: "",
    });
    const [loaderId, setLoaderId] = useState();

    const dispatch = useDispatch();
    const { connectionSettings, providerRoute, alertMessageType } = useSelector(
        (state) => state.app
    );
    const submitHandler = useSubmit();

    useEffect(() => {
        if (connectionSettings) {
            setSettingsState((prevState) => ({
                ...prevState,
                ...connectionSettings,
            }));
        }
    }, [connectionSettings]);

    const handleSubmit = useCallback(
        (testType) => {
            const { settings, error, message } = submitHandler(
                settingsState,
                testType
            );

            if (error) {
                dispatch(dispatchAlert(true, message, "error"));

                setTimeout(() => {
                    dispatch(dispatchAlert(false, message, "error"));
                }, 3000);
                return;
            }

            dispatch(
                saveProviderConnectionSettings(settings, providerRoute?.route)
            );
        },
        [submitHandler, settingsState, dispatch, providerRoute?.route]
    );

    return connectionSettings ? (
        <ModalComponent
            title="Connect Provider"
            primaryAction={{
                content: "Save",
                onAction: () => {
                    setLoaderId("saia_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "saia_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "saia_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("saia_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "saia_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "saia_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have a SAIA LTL Freight account to
                        use this application. if you don't have one, contact
                        SAIA LTL Freight at +1 800-765-7242 , or email{" "}
                        <a
                            href="mailto:customerservice@saia.com"
                            target="_blank"
                            rel="noreferrer"
                        >
                            customerservice@saia.com
                        </a>
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../carrier_logos/saia.png"
                                alt="Saia"
                                size="large"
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
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        nickname: value,
                                    })
                                }
                                label="Nickname"
                                type="text"
                                requiredIndicator
                            />

                            <TextField
                                label="Account number"
                                type="number"
                                min={1}
                                value={settingsState.account_number}
                                onChange={(value) => {
                                    if (value.length < 8)
                                        setSettingsState({
                                            ...settingsState,
                                            account_number: value,
                                        });
                                }}
                                requiredIndicator
                            />

                            <TextField
                                label="Account number postal code"
                                type="number"
                                min={1}
                                value={settingsState.account_number_postal_code}
                                onChange={(value) => {
                                    if (value.length < 8)
                                        setSettingsState({
                                            ...settingsState,
                                            account_number_postal_code: value,
                                        });
                                }}
                                requiredIndicator
                            />

                            <FormLayout.Group>
                                <TextField
                                    label="Third party account number"
                                    type="number"
                                    min={1}
                                    value={
                                        settingsState.third_party_account_number
                                    }
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            third_party_account_number: value,
                                        })
                                    }
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label="Username"
                                    type="text"
                                    value={settingsState.username}
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            username: value,
                                        })
                                    }
                                    requiredIndicator
                                />

                                <TextField
                                    label="Password"
                                    type="password"
                                    value={settingsState.password}
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            password: value,
                                        })
                                    }
                                    requiredIndicator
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
								Save
							</Button>
						</div>
					</FormLayout.Group> */}
                        </FormLayout>
                    </Form>
                </Fragment>
            </Modal.Section>
        </ModalComponent>
    ) : (
        // (
        //     <PageSkeleton>
        //         <Loading />
        //         </PageSkeleton>
        // );

        <div className="spinner">
            <Spinner />
        </div>
    );
}

export default memo(ConnectionSettinngs);
