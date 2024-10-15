import { useState, useCallback, memo, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Form,
    FormLayout,
    TextField,
    Banner,
    Button,
    Thumbnail,
    Spinner,
    Modal,
    Loading,
} from "@shopify/polaris";
import PageSkeleton from "../../PageSkeleton";
import "../provider.css";
import { saveProviderConnectionSettings } from "../../../Actions/Providers";
import { dispatchAlert } from "../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        client_id: "",
        client_secret: "",
        username: "",
        password: "",
        subscription_key: "",
    });
    const [loaderId, setLoaderId] = useState();
    const submitHandler = useSubmit();

    const [errors, setErrors] = useState({});

    const dispatch = useDispatch();
    const { connectionSettings, providerRoute, alertMessageType } = useSelector(
        (state) => state.app
    );

    useEffect(() => {
        if (connectionSettings) {
            setSettingsState((prevState) => ({
                ...prevState,
                ...connectionSettings,
            }));
        }
    }, [connectionSettings]);

    const isFormValid = (testType)=>{
        setErrors({});


        let validationErrors = {};

        if (!settingsState.nickname && !testType) {
            validationErrors.nickname = "Nickname is required.";
        }

        if (!settingsState.client_id && testType) {
            validationErrors.client_id = "Client id is required.";
        }
        if (!settingsState.username && testType) {
            validationErrors.username = "Username is required.";
        }
        if (!settingsState.password && testType) {
            validationErrors.password = "Password is required.";
        }
        if (!settingsState.subscription_key && testType) {
            validationErrors.subscription_key = "Subscription key is required.";
        }

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return false;

        }
        return true;
    }


    const handleSubmit = useCallback(
        (testType) => {
            if (isFormValid(testType)){
            const { settings, error, message } = submitHandler(
                settingsState,
                testType
            );



            dispatch(
                saveProviderConnectionSettings(settings, providerRoute?.route)
            );
        }
        },
        [submitHandler, settingsState, dispatch, providerRoute?.route]
    );

    return connectionSettings ? (
        <ModalComponent
            title="Connect Provider"
            primaryAction={{
                content: "Save",
                onAction: () => {
                    setLoaderId("tql_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "tql_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "tql_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("tql_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "tql_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "tql_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have a freight enabled TQL account
                        to use this application. If you do not have one, fill
                        this form to{" "}
                        <a
                            href="https://register.tql.com/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            register online.
                        </a>
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/tql.png"
                                alt="TQL"
                                size="large"
                            />
                        </div>
                    </div>
                    <br />
                    <Form onSubmit={handleSubmit}>
                        <FormLayout>
                            <TextField
                                value={settingsState.nickname || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        nickname: value,
                                    })
                                    if (errors.nickname) {
                                        setErrors({
                                            ...errors,
                                            nickname: "",
                                        });
                                    }
                                }}
                                label="Nickname"
                                type="text"
                                requiredIndicator
                                maxLength={50}
                                showCharacterCount
                                error={errors?.nickname}
                            />

                            <FormLayout.Group condensed>
                                <TextField
                                    value={settingsState.client_id || ""}
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            client_id: value,
                                        })
                                        if (errors.client_id) {
                                            setErrors({
                                                ...errors,
                                                client_id: "",
                                            });
                                        }
                                    }}
                                    label="Client ID"
                                    type="text"
                                    requiredIndicator
                                    maxLength={100}
                                    showCharacterCount
                                    error={errors?.client_id}
                                />

                                <TextField
                                    value={settingsState.client_secret || ""}
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            client_secret: value,
                                        })
                                    }
                                    label="Client secret"
                                    type="text"
                                    maxLength={100}
                                    showCharacterCount
                                />
                            </FormLayout.Group>

                            <FormLayout.Group condensed>
                                <TextField
                                    value={settingsState.username || ""}
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            username: value,
                                        })
                                        if (errors.username) {
                                            setErrors({
                                                ...errors,
                                                username: "",
                                            });
                                        }
                                    }}
                                    label="Username"
                                    type="text"
                                    requiredIndicator
                                    maxLength={100}
                                    showCharacterCount
                                    error={errors?.username}
                                />

                                <TextField
                                    value={settingsState.password || ""}
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            password: value,
                                        })
                                        if (errors.password) {
                                            setErrors({
                                                ...errors,
                                                password: "",
                                            });
                                        }
                                    }}
                                    label="Password"
                                    type="password"
                                    requiredIndicator
                                    maxLength={100}
                                    showCharacterCount
                                    error={errors?.password}
                                />
                            </FormLayout.Group>

                            <TextField
                                value={settingsState.subscription_key || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        subscription_key: value,
                                    })
                                    if (errors.subscription_key) {
                                        setErrors({
                                            ...errors,
                                            subscription_key: "",
                                        });
                                    }
                                }}
                                label="Subscription key"
                                type="text"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.subscription_key}
                            />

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
