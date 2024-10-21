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
    Stack,
    RadioButton,
    Label,
    Modal,
} from "@shopify/polaris";
import { saveProviderConnectionSettings } from "../../../Actions/Providers";
import { dispatchAlert } from "../../../Actions/Locations";
import useSubmit from "../../../Hooks/useSubmit";
import { CONNECTION_BUTTONS_STYLE } from "../../../Constants/constants";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        quick_transfer_auth_key: "",
        customer_reference_number: "",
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

        if (!settingsState.quick_transfer_auth_key && testType) {
            validationErrors.quick_transfer_auth_key =
                "Authentication key is required.";
        }
        if (!settingsState.customer_reference_number && testType) {
            validationErrors.customer_reference_number =
                "Customer reference number is required.";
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
                const { settings, error, message } = submitHandler(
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

    return connectionSettings ? (
        <ModalComponent
            title="Connect Provider"
            primaryAction={{
                content: "Save",
                onAction: () => {
                    setLoaderId("quick_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "quick_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "quick_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("quick_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "quick_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "quick_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have a Quick Transfer account to
                        use this application. If you do not have one, contact
                        Quick Transfer at 718-302-4141.
                    </Banner>

                    <Banner status="info">
                        <b>Note!</b> To book/schedule a shipment quoted by Quick
                        Transfer, email jacob@quicktransferinc.com.
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/quick-transfer.png"
                                alt="Quick Transfer"
                                size="large"
                            />
                        </div>
                    </div>
                    <br />
                    <Form onSubmit={handleSubmit}>
                        <FormLayout>
                            <TextField
                                value={settingsState?.nickname || ""}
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
                                maxLength={50}
                                showCharacterCount
                                requiredIndicator
                                error={errors?.nickname}
                            />

                            <TextField
                                value={
                                    settingsState?.quick_transfer_auth_key || ""
                                }
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        quick_transfer_auth_key: value,
                                    });
                                    if (errors.quick_transfer_auth_key) {
                                        setErrors({
                                            ...errors,
                                            quick_transfer_auth_key: "",
                                        });
                                    }
                                }}
                                label="Authentication key"
                                maxLength={100}
                                showCharacterCount
                                requiredIndicator
                                error={errors?.quick_transfer_auth_key}
                            />

                            <TextField
                                value={
                                    settingsState?.customer_reference_number ||
                                    ""
                                }
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        customer_reference_number: value,
                                    });
                                    if (errors.customer_reference_number) {
                                        setErrors({
                                            ...errors,
                                            customer_reference_number: "",
                                        });
                                    }
                                }}
                                label="Customer reference number"
                                maxLength={100}
                                showCharacterCount
                                requiredIndicator
                                error={errors?.customer_reference_number}
                            />

                            {/* <FormLayout.Group>
                        <div style={CONNECTION_BUTTONS_STYLE}>
                            <Button
                                primary
                                id="quick_transfer_test"
                                onClick={() => {
                                    setLoaderId("quick_transfer_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "quick_transfer_test"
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
                                id="quick_transfer_save"
                                onClick={() => {
                                    setLoaderId("quick_transfer_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "quick_transfer_save"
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
