import { useState, useCallback, memo, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Form,
    FormLayout,
    TextField,
    Banner,
    Thumbnail,
    Spinner,
    Select,
    Modal,
} from "@shopify/polaris";

import "../provider.css";
import { saveProviderConnectionSettings } from "../../../Actions/Providers";

import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

const shopifyShippingInitialState = {
    discounts: {
        domestic_services: {
            "01_p": "42.0",
            "13_p": "42.0",
            "02_p": "42.0",
            "12_p": "30.0",
            "12_c": "10.63",
            "03_p": "10.0",
            "03_c": "7.57",
        },
        international_services: {
            "07_p": "46.0",
            "65_p": "46.0",
            "08_p": "46.0",
            "11_p": "13.0",
            "11_c": "19.96",
        },
    },
    shopify_plan: "1",
};

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        rate_source: "2",
        nickname: "",
        account_number: "",
        username: "",
        password: "",
        api_access_key: "",
        ups_account_number: "",
        ups_client_id: "",
        ups_client_secret: "",
    });

    const [loaderId, setLoaderId] = useState("");
    const [formType, setFormType] = useState(1);
    const submitHandler = useSubmit();

    const [errors, setErrors] = useState({});

    const dispatch = useDispatch();
    const { connectionSettings, providerRoute, alertMessageType, shopOrigin } =
        useSelector((state) => state.app);

    useEffect(() => {
        if (connectionSettings) {
            setSettingsState((prevState) => ({
                ...prevState,
                ...connectionSettings,
            }));

            setFormType(connectionSettings?.rate_source || 2);
        }
    }, [connectionSettings]);

    const isFormValid = (testType) => {
        setErrors({});

        let validationErrors = {};

        if (!settingsState.nickname && !testType) {
            validationErrors.nickname = "Nickname is required.";
        }

        if (!settingsState.ups_account_number && testType) {
            validationErrors.ups_account_number = "Account number is required.";
        }
        if (!settingsState.ups_client_id && testType) {
            validationErrors.ups_client_id = "Client id is required.";
        }

        if (!settingsState.ups_client_secret && testType) {
            validationErrors.ups_client_secret =
                "Client secret id is required.";
        }

        if (!settingsState.account_number && testType) {
            validationErrors.account_number = "Account number is required.";
        }

        if (!settingsState.username && testType) {
            validationErrors.username = "Username is required.";
        }

        if (!settingsState.password && testType) {
            validationErrors.password = "Password is required.";
        }

        if (!settingsState.api_access_key && testType) {
            validationErrors.api_access_key = "Api secret key is required.";
        }

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return false;
        }
        return true;
    };

    const handleSubmit = useCallback(
        (testType) => {
            if (isFormValid(testType)) {
                let data = {};
                if (formType == 1) {
                    const {
                        nickname,
                        account_number,
                        username,
                        password,
                        api_access_key,
                    } = settingsState;

                    data = {
                        nickname,
                        account_number,
                        username,
                        password,
                        api_access_key,
                        rate_source: "1",
                    };
                } else {
                    const {
                        ups_client_secret,
                        ups_client_id,
                        ups_account_number,
                        nickname,
                    } = settingsState;

                    data = {
                        nickname,
                        ups_account_number,
                        ups_client_id,
                        ups_client_secret,
                        rate_source: "2",
                    };
                }
                const { settings, error, message } = submitHandler(
                    data,
                    testType
                );

                dispatch(
                    saveProviderConnectionSettings(
                        {
                            ...connectionSettings,
                            ...settings,
                        },
                        providerRoute?.route
                    )
                );
            }
        },
        [
            formType,
            submitHandler,
            settingsState,
            dispatch,
            connectionSettings,
            providerRoute?.route,
        ]
    );

    const selectStyles = {
        marginBottom: "20px !important",
    };

    const afterNickname = {
        marginTop: "2em",
    };

    return connectionSettings ? (
        <ModalComponent
            title="Connect Provider"
            primaryAction={{
                content: "Save",
                onAction: () => {
                    setLoaderId("ups_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "ups_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "ups_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("ups_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "ups_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "ups_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note! </b>

                        <>
                            You must have a UPS Small account to use this
                            application. If you do not have one contact UPS at
                            800-742-5877 or{" "}
                            <a
                                href="www.ups.com/one-to-one/login"
                                target="_blank"
                                rel="noreferrer"
                            >
                                register online.
                            </a>
                        </>
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/ups-small.png"
                                alt="UPS Small"
                                size="large"
                            />
                        </div>
                    </div>
                    <br />
                    <Form onSubmit={handleSubmit}>
                        <FormLayout>
                            <Select
                                label="Source of UPS rates"
                                value={settingsState.rate_source}
                                options={[
                                    {
                                        label: "Legacy API",
                                        value: "1",
                                    },
                                    {
                                        label: "New API",
                                        value: "2",
                                    },
                                ]}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        rate_source: value,
                                    });
                                    setFormType(value);
                                }}
                                style={selectStyles}
                            />

                            <TextField
                                value={settingsState.nickname || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        nickname: value,
                                    });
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

                            {formType == 1 && (
                                <FormLayout>
                                    <div style={afterNickname}>
                                        <TextField
                                            value={
                                                settingsState.account_number ||
                                                ""
                                            }
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    account_number: value,
                                                });
                                                if (errors.account_number) {
                                                    setErrors({
                                                        ...errors,
                                                        account_number: "",
                                                    });
                                                }
                                            }}
                                            label="Account number"
                                            type="text"
                                            requiredIndicator
                                            maxLength={50}
                                            showCharacterCount
                                            error={errors?.account_number}
                                        />
                                    </div>

                                    <FormLayout.Group condensed>
                                        <TextField
                                            value={settingsState.username || ""}
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    username: value,
                                                });
                                                if (errors.username) {
                                                    setErrors({
                                                        ...errors,
                                                        username: "",
                                                    });
                                                }
                                            }}
                                            label="Username"
                                            type="text"
                                            maxLength={100}
                                            showCharacterCount
                                            requiredIndicator
                                            error={errors?.username}
                                        />

                                        <TextField
                                            value={settingsState.password || ""}
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    password: value,
                                                });
                                                if (errors.password) {
                                                    setErrors({
                                                        ...errors,
                                                        password: "",
                                                    });
                                                }
                                            }}
                                            label="Password"
                                            type="password"
                                            maxLength={100}
                                            showCharacterCount
                                            requiredIndicator
                                            error={errors?.password}
                                        />
                                    </FormLayout.Group>

                                    <TextField
                                        value={
                                            settingsState.api_access_key || ""
                                        }
                                        onChange={(value) => {
                                            setSettingsState({
                                                ...settingsState,
                                                api_access_key: value,
                                            });
                                            if (errors.api_access_key) {
                                                setErrors({
                                                    ...errors,
                                                    api_access_key: "",
                                                });
                                            }
                                        }}
                                        label="API access key"
                                        type="text"
                                        maxLength={100}
                                        showCharacterCount
                                        requiredIndicator
                                        error={errors?.api_access_key}
                                    />
                                </FormLayout>
                            )}

                            {formType == 2 && (
                                <FormLayout>
                                    <div style={afterNickname}>
                                        <TextField
                                            value={
                                                settingsState.ups_account_number ||
                                                ""
                                            }
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    ups_account_number: value,
                                                });
                                                if (errors.ups_account_number) {
                                                    setErrors({
                                                        ...errors,
                                                        ups_account_number: "",
                                                    });
                                                }
                                            }}
                                            label="Account number"
                                            type="text"
                                            maxLength={50}
                                            showCharacterCount
                                            requiredIndicator
                                            error={errors?.ups_account_number}
                                        />
                                    </div>

                                    <TextField
                                        value={
                                            settingsState.ups_client_id || ""
                                        }
                                        onChange={(value) => {
                                            setSettingsState({
                                                ...settingsState,
                                                ups_client_id: value,
                                            });
                                            if (errors.ups_client_id) {
                                                setErrors({
                                                    ...errors,
                                                    ups_client_id: "",
                                                });
                                            }
                                        }}
                                        label="Client ID"
                                        type="text"
                                        maxLength={100}
                                        showCharacterCount
                                        requiredIndicator
                                        error={errors?.ups_client_id}
                                    />

                                    <TextField
                                        value={
                                            settingsState.ups_client_secret ||
                                            ""
                                        }
                                        onChange={(value) => {
                                            setSettingsState({
                                                ...settingsState,
                                                ups_client_secret: value,
                                            });
                                            if (errors.ups_client_secret) {
                                                setErrors({
                                                    ...errors,
                                                    ups_client_secret: "",
                                                });
                                            }
                                        }}
                                        label="Client secret"
                                        type="text"
                                        maxLength={100}
                                        showCharacterCount
                                        requiredIndicator
                                        error={errors?.ups_client_secret}
                                    />
                                </FormLayout>
                            )}

                            {/* <FormLayout.Group>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                alignItems: "center",
                                marginTop: "5px",
                            }}
                        >
                            <Button
                                variant="primary"
                                id="ups_test"
                                onClick={() => {
                                    setLoaderId("ups_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "ups_test"
                                }
                            >
                                Test Connection
                            </Button>

                            <span
                                style={{
                                    display: "inline-block",
                                    width: "5px",
                                }}
                            >
                                {" "}
                            </span>
                            <Button
                                variant="primary"
                                id="cdn_save"
                                onClick={() => {
                                    setLoaderId("ups_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "ups_save"
                                }
                            >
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
