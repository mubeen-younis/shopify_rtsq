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

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        randl_account_number: "",
        username: "",
        password: "",
        authentication_key: "",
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

        if (!settingsState.authentication_key && testType) {
            validationErrors.authentication_key = "API key is required.";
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
                    api_key: settingsState.authentication_key,
                };

                const { settings, error, message } = submitHandler(
                    tempSettings,
                    testType
                );

                //Added this line due to bug of not passing username and password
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
                    setLoaderId("randl_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "randl_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "randl_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("randl_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "randl_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "randl_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have an R+L Carriers account to
                        use this application. If you do not have one, contact
                        R+L Carriers at 800-543-5589, or request that someone
                        contact you by filling out this{" "}
                        <a
                            href="https://www2.rlcarriers.com/contact/contact-form"
                            target="_blank"
                            rel="noreferrer"
                        >
                            form
                        </a>
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/rl.png"
                                alt="RL Carriers"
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
                                value={settingsState.username  || ""}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        username: value,
                                    })
                                }
                                label="Username"
                                maxLength={100}
                                showCharacterCount
                            />
                            <TextField
                                value={settingsState.password  || ""}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        password: value,
                                    })
                                }
                                label="Password"
                                maxLength={100}
                                showCharacterCount
                            />
                            <TextField
                                value={settingsState.authentication_key  || ""}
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
                                label="API key"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.authentication_key}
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
