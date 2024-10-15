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
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettings() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        customer_code: "",
        api_key: "",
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

        if (!settingsState.customer_code && testType) {
            validationErrors.customer_code = "Customer code is required.";
        }
        if (!settingsState.api_key && testType) {
            validationErrors.api_key = "API key is required.";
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
                    setLoaderId("fxchr_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "fxchr_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "fxchr_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("fxchr_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "fxchr_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "fxchr_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have FedEx via CH Robinson account
                        to use this application. If you do not have one, contact
                        FedEx via CH Robinson at 1-855-229-6128 or{" "}
                        <a
                            href="https://www.chrobinson.com/en-us/shippers/freight-services/ltl/fed-ex-chr-parcel/"
                            target="_blank"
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
                                alt="FedEx via CH Robinson"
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
                                value={settingsState.customer_code || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        customer_code: value,
                                    });

                                    if (errors.customer_code) {
                                        setErrors({
                                            ...errors,
                                            customer_code: "",
                                        });
                                    }
                                }}
                                label="Customer code"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.customer_code}
                            />

                            <TextField
                                value={settingsState.api_key || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        api_key: value,
                                    });

                                    if (errors.api_key) {
                                        setErrors({
                                            ...errors,
                                            api_key: "",
                                        });
                                    }
                                }}
                                label="API key"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.api_key}
                            />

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
                                    setLoaderId("ct_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "ct_test"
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
                                id="ct_save"
                                onClick={() => {
                                    setLoaderId("ct_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "ct_save"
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

export default memo(ConnectionSettings);
