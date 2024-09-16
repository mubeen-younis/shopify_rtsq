import { useState, useCallback, memo, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Form,
    FormLayout,
    TextField,
    // Link,
    Thumbnail,
    Button,
    Spinner,
    Banner,
    Checkbox,
    Modal,
    Loading,
} from "@shopify/polaris";
import PageSkeleton from "../../PageSkeleton";
import "../provider.css";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

const address = { address: "", city: "", state: "", zip_code: "", country: "" };

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        meter_number: "",
        authentication_key: "",
        password: "",
        billing_account_number: "",
        shipper_account_number: "",
        // hub_id: '',
        billing_address: address,
        physical_address: address,
        third_party_account_number: "",
    });
    const [loaderId, setLoaderId] = useState();
    const [copyAdress, setCopyAdress] = useState(false);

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

    const copyBillingAdressValues = useCallback(
        (copy) => {
            if (copy) {
                const copiedValues = settingsState.billing_address;

                setSettingsState((prevState) => ({
                    ...prevState,
                    physical_address: copiedValues,
                }));
            } else {
                setSettingsState((prevState) => ({
                    ...prevState,
                    physical_address: address,
                }));
            }
        },
        [settingsState.billing_address]
    );

    return connectionSettings ? (
        <ModalComponent
            title="Connect Provider"
            primaryAction={{
                content: "Save Settings",
                onAction: () => {
                    setLoaderId("fx_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "fx_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "fx_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("fx_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "fx_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "fx_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have a freight enabled FedEx
                        account to use this application. If you do not have one,
                        contact FedEx at 800-463-3339 or{" "}
                        <a
                            href="http://www.fedex.com/us/oadr/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            register online
                        </a>
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/fedex.png"
                                alt="Fedex"
                                size="large"
                            />
                        </div>

                        {/* <div className={'col-xl-11 text-left'}>
					<span className='Polaris-TextStyle--variationStrong'>FedEx</span>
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
                                value={settingsState.meter_number}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        meter_number: value,
                                    })
                                }
                                label="Meter number"
                                type="text"
                                requiredIndicator
                            />
                            <FormLayout.Group>
                                <TextField
                                    label="Authentication key"
                                    type="text"
                                    value={settingsState.authentication_key}
                                    requiredIndicator
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            authentication_key: value,
                                        })
                                    }
                                />
                                <TextField
                                    label="Password"
                                    type="password"
                                    value={settingsState.password}
                                    requiredIndicator
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            password: value,
                                        })
                                    }
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label="Billing account number"
                                    type="text"
                                    value={settingsState.billing_account_number}
                                    requiredIndicator
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            billing_account_number: value,
                                        })
                                    }
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label="Shipper account number"
                                    type="text"
                                    value={settingsState.shipper_account_number}
                                    requiredIndicator
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            shipper_account_number: value,
                                        })
                                    }
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label="Billing address"
                                    type="text"
                                    placeholder="Billing address"
                                    value={
                                        settingsState.billing_address.address
                                    }
                                    requiredIndicator
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            billing_address: {
                                                ...settingsState.billing_address,
                                                address: value,
                                            },
                                        })
                                    }
                                />

                                <div className="fedex_div">
                                    <TextField
                                        label=""
                                        type="text"
                                        placeholder="City"
                                        value={
                                            settingsState.billing_address.city
                                        }
                                        onChange={(value) =>
                                            setSettingsState({
                                                ...settingsState,
                                                billing_address: {
                                                    ...settingsState.billing_address,
                                                    city: value,
                                                },
                                            })
                                        }
                                    />
                                </div>
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label=""
                                    type="text"
                                    placeholder="State e.g CA"
                                    value={settingsState.billing_address.state}
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            billing_address: {
                                                ...settingsState.billing_address,
                                                state: value,
                                            },
                                        })
                                    }
                                />

                                <TextField
                                    label=""
                                    type="text"
                                    placeholder="Zip code"
                                    value={
                                        settingsState.billing_address.zip_code
                                    }
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            billing_address: {
                                                ...settingsState.billing_address,
                                                zip_code: value,
                                            },
                                        })
                                    }
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label=""
                                    type="text"
                                    minLength={2}
                                    maxLength={2}
                                    placeholder="Country e.g US"
                                    value={
                                        settingsState.billing_address.country
                                    }
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            billing_address: {
                                                ...settingsState.billing_address,
                                                country: value,
                                            },
                                        })
                                    }
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <Checkbox
                                    label="Copy billing address to physical address"
                                    checked={copyAdress}
                                    onChange={(checked) => {
                                        setCopyAdress(checked);
                                        copyBillingAdressValues(checked);
                                    }}
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label="Physical address"
                                    type="text"
                                    placeholder="Physical address"
                                    value={
                                        settingsState.physical_address.address
                                    }
                                    requiredIndicator
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            physical_address: {
                                                ...settingsState.physical_address,
                                                address: value,
                                            },
                                        })
                                    }
                                />

                                <div className="fedex_div">
                                    <TextField
                                        label=""
                                        type="text"
                                        placeholder="City"
                                        value={
                                            settingsState.physical_address.city
                                        }
                                        onChange={(value) =>
                                            setSettingsState({
                                                ...settingsState,
                                                physical_address: {
                                                    ...settingsState.physical_address,
                                                    city: value,
                                                },
                                            })
                                        }
                                    />
                                </div>
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label=""
                                    type="text"
                                    placeholder="State e.g CA"
                                    value={settingsState.physical_address.state}
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            physical_address: {
                                                ...settingsState.physical_address,
                                                state: value,
                                            },
                                        })
                                    }
                                />
                                <TextField
                                    label=""
                                    type="text"
                                    placeholder="Zip code"
                                    value={
                                        settingsState.physical_address.zip_code
                                    }
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            physical_address: {
                                                ...settingsState.physical_address,
                                                zip_code: value,
                                            },
                                        })
                                    }
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label=""
                                    type="text"
                                    minLength={2}
                                    maxLength={2}
                                    placeholder="Country e.g US"
                                    value={
                                        settingsState.physical_address.country
                                    }
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            physical_address: {
                                                ...settingsState.physical_address,
                                                country: value,
                                            },
                                        })
                                    }
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label="Third party account number"
                                    type="number"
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

                            {/* <FormLayout.Group>
						<Link url='https://help.shopify.com/manual' external>
							Need help setting up your account?
						</Link>
					</FormLayout.Group>
					<FormLayout.Group>
						<TextField
							label='Fedex SmartPost hub ID (optional)'
							type='text'
							value={settingsState.hub_id}
							onChange={value =>
								setSettingsState({ ...settingsState, hub_id: value })
							}
						/>
					</FormLayout.Group> */}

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
    //     <div className="spinner">
    //         <Spinner />
    //     </div>
    // );
}

export default memo(ConnectionSettinngs);
