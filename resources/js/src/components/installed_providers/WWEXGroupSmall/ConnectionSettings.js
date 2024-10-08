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
import { saveProviderConnectionSettings } from "../../../Actions/Providers";
import { dispatchAlert } from "../../../Actions/Locations";
import useSubmit from "../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        client_id: "",
        wwex_client_secret: "",
    });

    const [loaderId, setLoaderId] = useState("");
    const [formType, setFormType] = useState(1);
    const submitHandler = useSubmit();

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

    const handleSubmit = useCallback(
        (testType) => {
            let data = {};

            const { nickname, wwex_client_secret, client_id } = settingsState;

            data = {
                nickname,
                client_id: client_id,
                wwex_client_secret: wwex_client_secret,
            };

            const { settings, error, message } = submitHandler(data, testType);

            if (error) {
                dispatch(dispatchAlert(true, message, "error"));

                setTimeout(() => {
                    dispatch(dispatchAlert(false, message, "error"));
                }, 3000);
                return;
            }

            dispatch(
                saveProviderConnectionSettings(
                    {
                        ...connectionSettings,
                        ...settings,
                    },
                    providerRoute?.route
                )
            );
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
                    setLoaderId("wwex_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "wwex_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "wwex_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("wwex_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "wwex_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "wwex_test",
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
                        Express or Unishippers to use this integration. To
                        request a new account:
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
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/wwex-group-v1.png"
                                alt="WWEX Group Small"
                                size="large"
                            />
                        </div>
                    </div>
                    <br />
                    <Form onSubmit={handleSubmit}>
                        <FormLayout>
                            <TextField
                                value={settingsState.nickname}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        nickname: value,
                                    })
                                }
                                label="Nickname"
                                type="text"
                                requiredIndicator
                            />

                            <TextField
                                value={settingsState?.client_id}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        client_id: value,
                                    })
                                }
                                label="Client ID"
                                type="text"
                                maxLength={100}
                                requiredIndicator
                            />

                            <TextField
                                value={settingsState?.wwex_client_secret}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        wwex_client_secret: value,
                                    })
                                }
                                label="Client secret"
                                type="text"
                                maxLength={100}
                                requiredIndicator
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
                                primary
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
                                primary
                                id="cdn_save"
                                onClick={() => {
                                    setLoaderId("wwex_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "wwex_save"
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
