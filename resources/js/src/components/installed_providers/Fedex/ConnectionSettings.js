import { useState, useCallback, memo, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Form,
    FormLayout,
    TextField,
    // Link,
    Thumbnail,
    Spinner,
    Banner,
    Checkbox,
    Select,
    Modal,
} from "@shopify/polaris";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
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

        api_type: "legacy",

        //For OLD API
        shipper_account_number: "",
        billing_address: address,
        physical_address: address,
        third_party_account_number: "",

        //New API key fields

        fedex_auth_key: "",
        fedex_secret_key: "",
    });
    const [loaderId, setLoaderId] = useState();
    const [copyAdress, setCopyAdress] = useState(false);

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
            if (!settingsState.billing_account_number && testType) {
                validationErrors.billing_account_number =
                    "Billing account number is required.";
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

        if (!settingsState.shipper_account_number && testType) {
            validationErrors.shipper_account_number =
                "Shipper account number is required.";
        }
        if (!settingsState.billing_address.address && testType) {
            validationErrors.billing_address_address = "Address is required.";
        }
        if (!settingsState.billing_address.city && testType) {
            validationErrors.billing_address_city = "City is required.";
        }
        if (!settingsState.billing_address.state && testType) {
            validationErrors.billing_address_state = "State is required.";
        }
        if (!settingsState.billing_address.zip_code && testType) {
            validationErrors.billing_address_zip_code = "Zip code is required.";
        }
        if (!settingsState.billing_address.country && testType) {
            validationErrors.billing_address_country = "Country is required.";
        }

        //For Physical Addresses

        if (!settingsState.physical_address.address && testType) {
            validationErrors.physical_address_address = "Address is required.";
        }
        if (!settingsState.physical_address.city && testType) {
            validationErrors.physical_address_city = "City is required.";
        }
        if (!settingsState.physical_address.state && testType) {
            validationErrors.physical_address_state = "State is required.";
        }
        if (!settingsState.physical_address.zip_code && testType) {
            validationErrors.physical_address_zip_code =
                "Zip code is required.";
        }
        if (!settingsState.physical_address.country && testType) {
            validationErrors.physical_address_country = "Country is required.";
        }

        if (Object.keys(validationErrors)?.length > 0) {
            setErrors(validationErrors);
            return false;
        }
        return true;
    };

    const handleSubmit = useCallback(
        (testType) => {
            if (isFormValid(testType)) {
                const {
                    nickname,
                    api_type,
                    shipper_account_number,
                    billing_address,
                    physical_address,
                    third_party_account_number,

                    //For OLD
                    meter_number,
                    authentication_key,
                    password,
                    billing_account_number,

                    //For NEW
                    fedex_auth_key,
                    fedex_secret_key,
                } = settingsState;

                let data = {
                    api_type,
                    shipper_account_number,
                    billing_address,
                    physical_address,
                    third_party_account_number,
                };

                if (settingsState?.api_type == "new") {
                    data = {
                        nickname,
                        fedex_auth_key,
                        fedex_secret_key,
                        ...data,
                    };
                } else {
                    data = {
                        nickname,
                        billing_account_number,
                        meter_number,
                        password,
                        authentication_key,
                        ...data,
                    };
                }

                const { settings, error, message } = submitHandler(
                    data,
                    testType
                );

                // if (error) {
                //     dispatch(dispatchAlert(true, message, "error"));

                //     setTimeout(() => {
                //         dispatch(dispatchAlert(false, message, "error"));
                //     }, 3000);
                //     return;
                // }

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
                                value={settingsState?.nickname || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        nickname: value,
                                    });
                                    setErrors((prevState) => ({
                                        ...prevState,
                                        nickname: "",
                                    }));
                                }}
                                label="Nickname"
                                type="text"
                                requiredIndicator
                                maxLength={50}
                                showCharacterCount
                                error={errors?.nickname}
                            />

                            {settingsState?.api_type == "new" ? (
                                <FormLayout>
                                    <FormLayout.Group>
                                        <TextField
                                            label="API key"
                                            type="text"
                                            value={
                                                settingsState?.fedex_auth_key || ""
                                            }
                                            requiredIndicator
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    fedex_auth_key: value,
                                                });
                                                setErrors((prevState) => ({
                                                    ...prevState,
                                                    fedex_auth_key: "",
                                                }));
                                            }}
                                            showCharacterCount
                                            maxLength={100}
                                            error={errors?.fedex_auth_key}
                                        />
                                    </FormLayout.Group>
                                    <FormLayout.Group>
                                        <TextField
                                            label="Secret key"
                                            type="text"
                                            value={
                                                settingsState?.fedex_secret_key || ""
                                            }
                                            requiredIndicator
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    fedex_secret_key: value,
                                                });
                                                setErrors((prevState) => ({
                                                    ...prevState,
                                                    fedex_secret_key: "",
                                                }));
                                            }}
                                            showCharacterCount
                                            maxLength={100}
                                            error={errors?.fedex_secret_key}
                                        />
                                    </FormLayout.Group>
                                </FormLayout>
                            ) : (
                                <FormLayout>
                                    <FormLayout.Group>
                                        <TextField
                                            label="Billing account number"
                                            type="text"
                                            value={
                                                settingsState?.billing_account_number || ""
                                            }
                                            requiredIndicator
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    billing_account_number:
                                                        value,
                                                });
                                                setErrors((prevState) => ({
                                                    ...prevState,
                                                    billing_account_number: "",
                                                }));
                                            }}
                                            showCharacterCount
                                            maxLength={50}
                                            error={
                                                errors?.billing_account_number
                                            }
                                        />
                                    </FormLayout.Group>
                                    <TextField
                                        value={settingsState?.meter_number || ""}
                                        onChange={(value) => {
                                            setSettingsState({
                                                ...settingsState,
                                                meter_number: value,
                                            });
                                            setErrors((prevState) => ({
                                                ...prevState,
                                                meter_number: "",
                                            }));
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
                                            value={settingsState?.password || ""}
                                            requiredIndicator
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    password: value,
                                                });
                                                setErrors((prevState) => ({
                                                    ...prevState,
                                                    password: "",
                                                }));
                                            }}
                                            showCharacterCount
                                            maxLength={50}
                                            error={errors?.password}
                                        />
                                        <TextField
                                            label="Authentication key"
                                            type="text"
                                            value={
                                                settingsState?.authentication_key || ""
                                            }
                                            requiredIndicator
                                            onChange={(value) => {
                                                setSettingsState({
                                                    ...settingsState,
                                                    authentication_key: value,
                                                });
                                                setErrors((prevState) => ({
                                                    ...prevState,
                                                    authentication_key: "",
                                                }));
                                            }}
                                            showCharacterCount
                                            maxLength={100}
                                            error={errors?.authentication_key}
                                        />
                                    </FormLayout.Group>
                                </FormLayout>
                            )}

                            <FormLayout.Group>
                                <TextField
                                    label="Shipper account number"
                                    type="text"
                                    value={
                                        settingsState?.shipper_account_number || ""
                                    }
                                    requiredIndicator
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            shipper_account_number: value,
                                        });
                                        setErrors((prevState) => ({
                                            ...prevState,
                                            shipper_account_number: "",
                                        }));
                                    }}
                                    maxLength={50}
                                    showCharacterCount
                                    error={errors?.shipper_account_number}
                                />
                            </FormLayout.Group>

                            {/* Billing Address Fields section start */}
                            <FormLayout.Group>
                                <TextField
                                    label="Billing address"
                                    type="text"
                                    placeholder="Billing address"
                                    value={
                                        settingsState?.billing_address?.address || ""
                                    }
                                    requiredIndicator
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            billing_address: {
                                                ...settingsState.billing_address,
                                                address: value,
                                            },
                                        });
                                        setErrors((prevState) => ({
                                            ...prevState,
                                            billing_address_address: "",
                                        }));
                                    }}
                                    maxLength={100}
                                    showCharacterCount
                                    error={errors?.billing_address_address}
                                />

                                <div style={{ marginTop: "2em" }}>
                                    <TextField
                                        label=""
                                        type="text"
                                        placeholder="City"
                                        value={
                                            settingsState?.billing_address?.city || ""
                                        }
                                        onChange={(value) => {
                                            setSettingsState({
                                                ...settingsState,
                                                billing_address: {
                                                    ...settingsState.billing_address,
                                                    city: value,
                                                },
                                            });
                                            setErrors((prevState) => ({
                                                ...prevState,
                                                billing_address_city: "",
                                            }));
                                        }}
                                        maxLength={30}
                                        showCharacterCount
                                        error={errors?.billing_address_city}
                                    />
                                </div>
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label=""
                                    type="text"
                                    placeholder="State e.g CA"
                                    value={
                                        settingsState?.billing_address?.state || ""
                                    }
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            billing_address: {
                                                ...settingsState.billing_address,
                                                state: value,
                                            },
                                        });
                                        setErrors((prevState) => ({
                                            ...prevState,
                                            billing_address_state: "",
                                        }));
                                    }}
                                    maxLength={2}
                                    showCharacterCount
                                    error={errors?.billing_address_state}
                                />

                                <TextField
                                    label=""
                                    type="text"
                                    placeholder="Zip code"
                                    value={
                                        settingsState.billing_address.zip_code || ""
                                    }
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            billing_address: {
                                                ...settingsState.billing_address,
                                                zip_code: value,
                                            },
                                        });
                                        setErrors((prevState) => ({
                                            ...prevState,
                                            billing_address_zip_code: "",
                                        }));
                                    }}
                                    maxLength={50}
                                    showCharacterCount
                                    error={errors?.billing_address_zip_code}
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label=""
                                    type="text"
                                    maxLength={2}
                                    showCharacterCount
                                    placeholder="Country e.g US"
                                    value={
                                        settingsState.billing_address.country ||
                                        ""
                                    }
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            billing_address: {
                                                ...settingsState.billing_address,
                                                country: value,
                                            },
                                        });
                                        setErrors((prevState) => ({
                                            ...prevState,
                                            billing_address_country: "",
                                        }));
                                    }}
                                    error={errors?.billing_address_country}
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

                            {/* Physical Address fields */}

                            <FormLayout.Group>
                                <TextField
                                    label="Physical address"
                                    type="text"
                                    placeholder="Physical address"
                                    maxLength={100}
                                    showCharacterCount
                                    value={
                                        settingsState?.physical_address?.address || ""
                                    }
                                    requiredIndicator
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            physical_address: {
                                                ...settingsState.physical_address,
                                                address: value,
                                            },
                                        });
                                        setErrors((prevState) => ({
                                            ...prevState,
                                            physical_address_address: "",
                                        }));
                                    }}
                                    error={errors?.physical_address_address}
                                />

                                <div style={{ marginTop: "2em" }}>
                                    <TextField
                                        label=""
                                        type="text"
                                        placeholder="City"
                                        maxLength={30}
                                        showCharacterCount
                                        value={
                                            settingsState?.physical_address
                                                ?.city || ""
                                        }
                                        onChange={(value) => {
                                            setSettingsState({
                                                ...settingsState,
                                                physical_address: {
                                                    ...settingsState.physical_address,
                                                    city: value,
                                                },
                                            });
                                            setErrors((prevState) => ({
                                                ...prevState,
                                                physical_address_city: "",
                                            }));
                                        }}
                                        error={errors?.physical_address_city}
                                    />
                                </div>
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label=""
                                    type="text"
                                    maxLength={2}
                                    showCharacterCount
                                    placeholder="State e.g CA"
                                    value={settingsState.physical_address.state || ""}
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            physical_address: {
                                                ...settingsState.physical_address,
                                                state: value,
                                            },
                                        });
                                        setErrors((prevState) => ({
                                            ...prevState,
                                            physical_address_state: "",
                                        }));
                                    }}
                                    error={errors?.physical_address_state}
                                />
                                <TextField
                                    label=""
                                    type="text"
                                    maxLength={50}
                                    showCharacterCount
                                    placeholder="Zip code"
                                    value={
                                        settingsState.physical_address.zip_code  || ""
                                    }
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            physical_address: {
                                                ...settingsState.physical_address,
                                                zip_code: value,
                                            },
                                        });
                                        setErrors((prevState) => ({
                                            ...prevState,
                                            physical_address_zip_code: "",
                                        }));
                                    }}
                                    error={errors?.physical_address_zip_code}
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label=""
                                    type="text"
                                    maxLength={2}
                                    showCharacterCount
                                    placeholder="Country e.g US"
                                    value={
                                        settingsState.physical_address
                                            .country || ""
                                    }
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            physical_address: {
                                                ...settingsState.physical_address,
                                                country: value,
                                            },
                                        });
                                        setErrors((prevState) => ({
                                            ...prevState,
                                            physical_address_country: "",
                                        }));
                                    }}
                                    error={errors?.physical_address_country}
                                />
                            </FormLayout.Group>

                            <FormLayout.Group>
                                <TextField
                                    label="Third party account number"
                                    type="text"
                                    value={
                                        settingsState?.third_party_account_number ||
                                        ""
                                    }
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            third_party_account_number: value,
                                        })
                                    }
                                    maxLength={50}
                                    showCharacterCount
                                />
                            </FormLayout.Group>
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
