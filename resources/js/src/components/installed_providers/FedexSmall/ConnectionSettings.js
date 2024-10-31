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
    Select,
    Modal,
} from "@shopify/polaris";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import { CONNECTION_BUTTONS_STYLE } from "../../../Constants/constants";
import ModalComponent from "../../../utils/ModalComponent";

const hub_id_options = [
    "Select",
    "5185 (Allentown)",
    "5303 (Atlanta)",
    "5281 (Charlotte)",
    "5929 (Chino)",
    "5751 (Dallas)",
    "5802 (Denver)",
    "5481 (Detroit)",
    "5087 (Edison)",
    "5431 (Grove city)",
    "5771 (Houston)",
    "5436 (Groveport Ohio)",
    "5902 (Los Angeles)",
    "5465 (Indianapolis)",
    "5648 (Kansas City)",
    "5254 (Martinsburg)",
    "5379 (Memphis)",
    "5552 (Minneapolis)",
    "5531 (New Berlin)",
    "5110 (Newburgh)",
    "5015 (Northborough)",
    "5327 (Orlando)",
    "5194 (Philadelphia)",
    "5854 (Phoenix)",
    "5150 (Pittsburgh)",
    "5958 (Sacramento)",
    "5843 (Salt Lake City)",
    "5983 (Seattle)",
    "5631 (St. Louis)",
    "5893 (Reno)",
];

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        account_number: "",

        meter_number: "",
        password: "",
        authentication_key: "",
        hub_id: "",

        api_type: "legacy",
        //New API key fields

        fedex_auth_key: "",
        fedex_secret_key: "",
    });
    const [loaderId, setLoaderId] = useState();

    const [errors, setErrors] = useState({});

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

    const isFormValid = (testType) => {
        setErrors({});

        let validationErrors = {};

        if (!settingsState.nickname && !testType) {
            validationErrors.nickname = "Nickname is required.";
        }

        if (settingsState?.api_type == "new") {
            if (!settingsState.fedex_auth_key && testType) {
                validationErrors.fedex_auth_key = "API key is required.";
            }
            if (!settingsState.fedex_secret_key && testType) {
                validationErrors.fedex_secret_key = "Secret key is required.";
            }
        } else {
            if (!settingsState.account_number && testType) {
                validationErrors.account_number = "Account number is required.";
            }
            if (!settingsState.meter_number && testType) {
                validationErrors.meter_number = "Meter number is required.";
            }
            if (!settingsState.password && testType) {
                validationErrors.password = "Password is required.";
            }
            if (!settingsState.authentication_key && testType) {
                validationErrors.authentication_key =
                    "Authentication key is required.";
            }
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
                const { nickname, api_type, account_number } = settingsState;
                let data = {
                    nickname,
                    api_type,
                    account_number,
                };

                if (settingsState?.api_type == "new") {
                    const { fedex_auth_key, fedex_secret_key } = settingsState;

                    data = {
                        fedex_auth_key,
                        fedex_secret_key,
                        ...data,
                    };
                } else {
                    const {
                        meter_number,
                        authentication_key,
                        password,
                        hub_id,
                    } = settingsState;

                    data = {
                        ...data,
                        meter_number,
                        authentication_key,
                        password,
                        hub_id,
                    };
                }

                const { settings, error, message } = submitHandler(
                    data,
                    testType
                );

                dispatch(
                    saveProviderConnectionSettings(
                        settings,
                        providerRoute?.route
                    )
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
                    setLoaderId("cdn_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "cdn_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "cdn_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("cdn_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "cdn_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "cdn_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have a Fedex account to use this
                        application. If you do not have one, contact FedEx at
                        800-463-3339 or{" "}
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
                                source="../../images/fedex-small.png"
                                alt="FedEx Small"
                                size="large"
                            />
                        </div>
                    </div>
                    <br />
                    <Form onSubmit={handleSubmit}>
                        <FormLayout>
                            <FormLayout.Group>
                                <Select
                                    label="Which API will you connect to?"
                                    value={settingsState?.api_type}
                                    options={[
                                        {
                                            label: "New API",
                                            value: "new",
                                        },
                                        {
                                            label: "Legacy API",
                                            value: "legacy",
                                        },
                                    ]}
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            api_type: value,
                                        });
                                    }}
                                />
                            </FormLayout.Group>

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
                            {settingsState?.api_type == "new" && (
                                <FormLayout>
                                    <FormLayout.Group>
                                        <TextField
                                            label="API key"
                                            type="text"
                                            value={
                                                settingsState?.fedex_auth_key ||
                                                ""
                                            }
                                            requiredIndicator
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    fedex_auth_key: value,
                                                });
                                                if (errors.fedex_auth_key) {
                                                    setErrors({
                                                        ...errors,
                                                        fedex_auth_key: "",
                                                    });
                                                }
                                            }}
                                            maxLength={100}
                                            showCharacterCount
                                            error={errors?.fedex_auth_key}
                                        />
                                    </FormLayout.Group>
                                    <FormLayout.Group>
                                        <TextField
                                            label="Secret key"
                                            type="text"
                                            value={
                                                settingsState?.fedex_secret_key ||
                                                ""
                                            }
                                            requiredIndicator
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    fedex_secret_key: value,
                                                });
                                                if (errors.fedex_secret_key) {
                                                    setErrors({
                                                        ...errors,
                                                        fedex_secret_key: "",
                                                    });
                                                }
                                            }}
                                            maxLength={100}
                                            showCharacterCount
                                            error={errors?.fedex_secret_key}
                                        />
                                    </FormLayout.Group>
                                </FormLayout>
                            )}

                            <TextField
                                value={settingsState.account_number || ""}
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
                                maxLength={50}
                                requiredIndicator
                                showCharacterCount
                                error={errors?.account_number}
                            />

                            {settingsState?.api_type == "legacy" && (
                                <FormLayout>
                                    {" "}
                                    <TextField
                                        value={settingsState.meter_number || ""}
                                        onChange={(value) => {
                                            setSettingsState({
                                                ...settingsState,
                                                meter_number: value,
                                            });
                                            if (errors.meter_number) {
                                                setErrors({
                                                    ...errors,
                                                    meter_number: "",
                                                });
                                            }
                                        }}
                                        label="Meter number"
                                        type="text"
                                        requiredIndicator
                                        maxLength={50}
                                        showCharacterCount
                                        error={errors?.meter_number}
                                    />
                                    <FormLayout.Group>
                                        <TextField
                                            label="Password"
                                            type="password"
                                            value={settingsState.password || ""}
                                            requiredIndicator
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
                                            maxLength={50}
                                            showCharacterCount
                                            error={errors?.password}
                                        />

                                        <TextField
                                            label="Authentication key"
                                            type="text"
                                            value={
                                                settingsState.authentication_key ||
                                                ""
                                            }
                                            requiredIndicator
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    authentication_key: value,
                                                });
                                                if (errors.authentication_key) {
                                                    setErrors({
                                                        ...errors,
                                                        authentication_key: "",
                                                    });
                                                }
                                            }}
                                            maxLength={100}
                                            showCharacterCount
                                            error={errors?.authentication_key}
                                        />
                                    </FormLayout.Group>
                                    <FormLayout.Group>
                                        <Select
                                            label="Hub ID"
                                            options={hub_id_options}
                                            value={settingsState.hub_id}
                                            onChange={(value) =>
                                                setSettingsState({
                                                    ...settingsState,
                                                    hub_id: value,
                                                })
                                            }
                                        />
                                    </FormLayout.Group>
                                </FormLayout>
                            )}

                            {/* <FormLayout.Group>
                        <div style={CONNECTION_BUTTONS_STYLE}>
                            <Button
                                primary
                                id="fx_test"
                                onClick={() => {
                                    setLoaderId("fx_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "fx_test"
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
                                primary
                                id="fx_save"
                                onClick={() => {
                                    setLoaderId("fx_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "fx_save"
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
        <div style={{ textAlign: "center" }}>
            <Spinner />
        </div>
    );
}

export default memo(ConnectionSettinngs);
