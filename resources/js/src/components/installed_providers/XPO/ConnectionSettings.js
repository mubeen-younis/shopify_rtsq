import { useState, useCallback, memo, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Form,
    FormLayout,
    TextField,
    Banner,
    Thumbnail,
    Spinner,
    RadioButton,
    InlineStack,
    Modal,
    Loading,
} from "@shopify/polaris";
import PageSkeleton from "../../PageSkeleton";
import "../provider.css";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import { capitalizeString } from "../../../utils/helper";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const { shopOrigin } = useSelector((state) => state.app);
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        customer_account_number: "",
        username: "",
        password: "",
        billing_postal_code: "",
        bill_to_account_number: "",
        api_key: "",
        test_account_number: "1",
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

    const isFormValid = (testType) => {
        setErrors({});

        let validationErrors = {};

        if (!settingsState.nickname && !testType) {
            validationErrors.nickname = "Nickname is required.";
        }

        if (!settingsState.customer_account_number && testType) {
            validationErrors.customer_account_number =
                "Customer account number is required.";
        }
        if (!settingsState.username && testType) {
            validationErrors.username = "Username is required.";
        }
        if (!settingsState.password && testType) {
            validationErrors.password = "Password is required.";
        }
        if (!settingsState.billing_postal_code && testType) {
            validationErrors.billing_postal_code =
                "Billing postal code is required.";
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
                const { settings, error, message } = handleValidationXPO(
                    settingsState,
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

    const handleValidationXPO = (connection_settings, testType) => {
        if (
            connection_settings.test_account_number == "2" &&
            testType == 1 &&
            (connection_settings.bill_to_account_number == "" ||
                connection_settings.bill_to_account_number == null)
        ) {
            return {
                settings: connection_settings,
                error: true,
                message: "Third party account number is required",
            };
        }

        const keys = Object.keys(connection_settings);
        for (const key of keys) {
            let field = key,
                str = "";
            if (
                (connection_settings[key] === null ||
                    connection_settings[key] === "") &&
                key !== "bill_to_account_number" &&
                key !== "api_key"
            ) {
                if (field.indexOf("_") > 0) {
                    field = field.split("_");
                    str = capitalizeString(field[0]);
                    field.shift();

                    for (const f of field) str += " " + f;
                } else if (!field.toLowerCase().includes("api"))
                    str = capitalizeString(field);

                // Removes nickname required in case of test connection
                if (str == "Nickname" && testType == 1) {
                    continue;
                }

                return {
                    settings: connection_settings,
                    error: true,
                    message: str + " is required.",
                };
            }
        }

        let settings = {
            ...connection_settings,
            store_url: shopOrigin,
        };

        if (testType === 1) {
            delete settings?.installed_provider_id;
            settings = { ...settings, testType };
        }

        if (testType === null) {
            settings.provider_id = providerRoute.id;

            if (providerRoute?.installed_provider_id) {
                settings.installed_provider_id =
                    providerRoute.installed_provider_id;
                settings.action = "edit_provider";
            }
        }

        return {
            settings,
            error: false,
        };
    };

    return connectionSettings ? (
        <ModalComponent
            title="Connect Provider"
            primaryAction={{
                content: "Save",
                onAction: () => {
                    setLoaderId("xpo_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "xpo_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "xpo_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("xpo_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "xpo_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "xpo_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have an XPO account to use this
                        application. If you do not have one, contact XPO at
                        800-755-2728, or{" "}
                        <a
                            href="https://ltl.xpo.com/webapp/membership_app/membershipSignupCompanySearch.do"
                            target="_blank"
                            rel="noreferrer"
                        >
                            Create an LTL.XPO.com Account
                        </a>
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/xpo-logistics.png"
                                alt="XPO"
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

                            <TextField
                                value={
                                    settingsState.customer_account_number || ""
                                }
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        customer_account_number: value,
                                    });
                                    if (errors.customer_account_number) {
                                        setErrors({
                                            ...errors,
                                            customer_account_number: "",
                                        });
                                    }
                                }}
                                label="Pickup/Delivery Account Number"
                                requiredIndicator
                                maxLength={50}
                                showCharacterCount
                                error={errors?.customer_account_number}
                            />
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
                                requiredIndicator
                                maxLength={50}
                                showCharacterCount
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
                                requiredIndicator
                                maxLength={50}
                                showCharacterCount
                                error={errors?.password}
                            />
                            <TextField
                                value={settingsState.billing_postal_code || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        billing_postal_code: value,
                                    });
                                    if (errors.billing_postal_code) {
                                        setErrors({
                                            ...errors,
                                            billing_postal_code: "",
                                        });
                                    }
                                }}
                                label="Pickup/Delivery Postal Code"
                                requiredIndicator
                                maxLength={10}
                                showCharacterCount
                                error={errors?.billing_postal_code}
                            />
                            <TextField
                                value={
                                    settingsState.bill_to_account_number || ""
                                }
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        bill_to_account_number: value,
                                    })
                                }
                                label="Bill To Account Number"
                                maxLength={50}
                                showCharacterCount
                            />
                            <TextField
                                value={settingsState.api_key || ""}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        api_key: value,
                                    })
                                }
                                label="API key"
                                maxLength={100}
                                showCharacterCount
                            />
                            <InlineStack blockAlign="center" gap={50}>
                                <RadioButton
                                    label="Test Account Number"
                                    checked={
                                        settingsState.test_account_number == 1
                                    }
                                    onChange={() =>
                                        setSettingsState({
                                            ...settingsState,
                                            test_account_number: 1,
                                        })
                                    }
                                />

                                <RadioButton
                                    label="Test Bill To Account Number"
                                    checked={
                                        settingsState.test_account_number == 2
                                    }
                                    onChange={() =>
                                        setSettingsState({
                                            ...settingsState,
                                            test_account_number: 2,
                                        })
                                    }
                                />
                            </InlineStack>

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
                                id="chr_test"
                                onClick={() => {
                                    setLoaderId("randl_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "randl_test"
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
                                id="randl_save"
                                onClick={() => {
                                    setLoaderId("randl_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "randl_save"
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
