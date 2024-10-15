import { useState, useCallback, memo, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Form,
    FormLayout,
    TextField,
    Button,
    Thumbnail,
    Spinner,
    Banner,
    Modal,
    Loading,
} from "@shopify/polaris";
import PageSkeleton from "../../PageSkeleton";
import "../provider.css";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import { CONNECTION_BUTTONS_STYLE } from "../../../Constants/constants";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        carrier_id: "",
        shipengine_api_key: "",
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

        if (!settingsState.carrier_id && testType) {
            validationErrors.carrier_id = "Carrier id is required.";
        }
        if (!settingsState.shipengine_api_key && testType) {
            validationErrors.shipengine_api_key =
                "Ship engine api key is required.";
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
                let tempSettings = {
                    nickname: settingsState.nickname,
                };
                const { settings, error, message } = submitHandler(
                    tempSettings,
                    testType
                );

                tempSettings = { ...settingsState, ...settings };

                dispatch(
                    saveProviderConnectionSettings(
                        tempSettings,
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
                    setLoaderId("shipengine_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" &&
                    loaderId === "shipengine_save",
                disabled:
                    alertMessageType === "loading" &&
                    loaderId === "shipengine_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("shipengine_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "shipengine_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "shipengine_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <>
                            Take advantage of our partnership with ShipEngine to
                            save up to 62% off UPS 2nd Day Air and 48% on UPS
                            Ground.The plugin doesn't require a Carrier ID or
                            ShipEngine API key to return shipping quotes.
                            However, you may find that inputting your account's
                            Carrier ID and ShipEngine API key results in less
                            expensive shipping quotes. Follow the instructions
                            in the User Guide to locate your Carrier ID and
                            ShipEngine API key.
                        </>
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/shipengine_crop.png"
                                alt="UPS via ShipEngine"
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
                                maxLength={50}
                                showCharacterCount
                                requiredIndicator
                                error={errors?.nickname}
                            />

                            <TextField
                                value={settingsState?.carrier_id || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        carrier_id: value,
                                    });
                                    if (errors.carrier_id) {
                                        setErrors({
                                            ...errors,
                                            carrier_id: "",
                                        });
                                    }
                                }}
                                label="Carrier ID"
                                maxLength={100}
                                showCharacterCount
                                requiredIndicator
                                type="text"
                                error={errors?.carrier_id}
                            />

                            <TextField
                                value={settingsState?.shipengine_api_key || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        shipengine_api_key: value,
                                    });
                                    if (errors.shipengine_api_key) {
                                        setErrors({
                                            ...errors,
                                            shipengine_api_key: "",
                                        });
                                    }
                                }}
                                label="ShipEngine API key"
                                maxLength={100}
                                showCharacterCount
                                type="text"
                                requiredIndicator
                                error={errors?.shipengine_api_key}
                            />

                            {/* <FormLayout.Group>
                        <div style={CONNECTION_BUTTONS_STYLE}>
                            <Button
                                variant="primary"
                                id="chr_test"
                                onClick={() => {
                                    setLoaderId("shipengine_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "shipengine_test"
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
                                id="shipengine_save"
                                onClick={() => {
                                    setLoaderId("shipengine_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "shipengine_save"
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
        //  (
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
