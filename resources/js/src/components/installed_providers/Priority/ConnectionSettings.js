import {
    Banner,
    Button,
    Form,
    FormLayout,
    Spinner,
    InlineStack,
    TextField,
    Thumbnail,
    Modal,
    Loading,
} from "@shopify/polaris";
import PageSkeleton from "../../PageSkeleton";
import "../provider.css";
import { Fragment, memo, useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { dispatchAlert } from "../../../Actions/Locations";
import { saveProviderConnectionSettings } from "../../../Actions/Providers";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        api_key: "",
    });
    const [loaderId, setLoaderId] = useState("");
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

                let errorMsg = "";

                if (error || errorMsg !== "") {
                    const alertMsg = error ? message : errorMsg;
                    dispatch(dispatchAlert(true, alertMsg, "error"));

                    setTimeout(() => {
                        dispatch(dispatchAlert(false, alertMsg, "error"));
                    }, 2000);

                    return;
                }

                dispatch(
                    saveProviderConnectionSettings(
                        {
                            ...connectionSettings,
                            ...settings,
                            contract_id: settingsState.contract_id,
                        },
                        providerRoute?.route
                    )
                );
            }
        },
        [
            submitHandler,
            settingsState,
            dispatch,
            connectionSettings,
            providerRoute?.route,
        ]
    );

    return connectionSettings ? (
        <ModalComponent
            title="Connect Provider"
            primaryAction={{
                content: "Save",
                onAction: () => {
                    setLoaderId("priority_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" &&
                    loaderId === "priority_save",
                disabled:
                    alertMessageType === "loading" &&
                    loaderId === "priority_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("priority_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "priority_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "priority_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note! </b> You must have a Priority 1 account to use
                        this application. If you do not have one contact
                        Priority 1 at 480-479-4197.
                    </Banner>
                    <br />
                    <div className="row align-items-center mt-3">
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/priority.png"
                                alt="Priority 1"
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
                                type="text"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.api_key}
                            />

                            {/* <FormLayout.Group>
                        <div style={styles}>
                            <InlineStack
                                // distribution="trailing"
                                align="end"
                                gap={200}
                            >
                                <Button
                                    primary
                                    id="priority_test"
                                    onClick={() => {
                                        setLoaderId("priority_test");
                                        handleSubmit(1);
                                    }}
                                    loading={
                                        alertMessageType === "loading" &&
                                        loaderId === "priority_test"
                                    }
                                >
                                    Test Connection
                                </Button>

                                <Button
                                    primary
                                    id="priority_save"
                                    onClick={() => {
                                        setLoaderId("priority_save");
                                        handleSubmit(null);
                                    }}
                                    loading={
                                        alertMessageType === "loading" &&
                                        loaderId === "priority_save"
                                    }
                                >
                                    Save
                                </Button>
                            </InlineStack>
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
