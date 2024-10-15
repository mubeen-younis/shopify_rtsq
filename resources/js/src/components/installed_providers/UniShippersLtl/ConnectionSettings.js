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
    Checkbox,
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
        client_id: "",
        uniship_client_secret: "",
        uniship_username: "",
        uniship_password: "",
        uniship_nmfc_required: false,
    });
    const [loaderId, setLoaderId] = useState();
    const submitHandler = useSubmit();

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

    const handleSubmit = useCallback(
        (testType) => {
            const { settings, error, message } = submitHandler(
                settingsState,
                testType
            );

            if (error) {
                dispatch(dispatchAlert(true, message, "error"));

                setTimeout(() => {
                    dispatch(dispatchAlert(false, message, "error"));
                }, 3000);
                return;
            }

            dispatch(
                saveProviderConnectionSettings(settings, providerRoute?.route)
            );
        },
        [submitHandler, settingsState, dispatch, providerRoute?.route]
    );

    return connectionSettings ? (
        <ModalComponent
            title="Connect Provider"
            primaryAction={{
                content: "Save",
                onAction: () => {
                    setLoaderId("uniship_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" &&
                    loaderId === "uniship_save",
                disabled:
                    alertMessageType === "loading" &&
                    loaderId === "uniship_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("uniship_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "uniship_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "uniship_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have an account with Worldwide
                        Express, Unishippers, or GlobalTranz to use this
                        integration. To request a new account:
                        <a
                            className="removeUnderLine"
                            href="https://wwex.com/our-technology/e-commerce-solutions"
                            target="_blank"
                            rel="noreferrer"
                        >
                            {" "}
                            Worldwide Express New Account Request Form{" "}
                        </a>{" "}
                        |{"  "}
                        <a
                            className="removeUnderLine"
                            href="https://www.unishippers.com/request-shipping-consultation"
                            target="_blank"
                            rel="noreferrer"
                        >
                            {" "}
                            Unishippers New Account Request Form{" "}
                        </a>{" "}
                        |{"  "}
                        <a
                            className="removeUnderLine"
                            href="https://www.globaltranz.com/contact/request-a-quote"
                            target="_blank"
                            rel="noreferrer"
                        >
                            GlobalTranz New Account Request Form
                        </a>
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/wwex-group-v1.png"
                                alt="UniShippers Ltl"
                                size="large"
                            />
                        </div>
                    </div>
                    <br />
                    <Form onSubmit={handleSubmit}>
                        <FormLayout>
                            <TextField
                                value={settingsState.nickname || ""}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        nickname: value,
                                    })
                                }
                                label="Nickname"
                                type="text"
                                requiredIndicator
                                maxLength={50}
                                showCharacterCount
                            />

                            <TextField
                                value={settingsState.client_id || ""}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        client_id: value,
                                    })
                                }
                                label="Client ID"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                            />

                            <TextField
                                value={settingsState.uniship_client_secret || ""}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        uniship_client_secret: value,
                                    })
                                }
                                label="Client secret"
                                requiredIndicator
                                maxLength={256}
                                showCharacterCount
                            />
                            <TextField
                                value={settingsState.uniship_username || ""}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        uniship_username: value,
                                    })
                                }
                                label="Username"
                                maxLength={100}
                                showCharacterCount
                            />
                            <TextField
                                value={settingsState.uniship_password || ""}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        uniship_password: value,
                                    })
                                }
                                label="Password"
                                maxLength={100}
                                showCharacterCount
                            />

                            <Checkbox
                                label="My account requires NMFC numbers"
                                checked={settingsState?.uniship_nmfc_required}
                                onChange={(checked) =>
                                    setSettingsState({
                                        ...settingsState,
                                        uniship_nmfc_required: checked,
                                    })
                                }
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
                                id="uniship_test"
                                onClick={() => {
                                    setLoaderId("uniship_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "uniship_test"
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
                                id="uniship_save"
                                onClick={() => {
                                    setLoaderId("uniship_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "uniship_save"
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
