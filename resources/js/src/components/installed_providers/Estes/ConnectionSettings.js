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
    Modal,
    Loading,
} from "@shopify/polaris";
import PageSkeleton from "../../PageSkeleton";
import "../provider.css";
import { saveProviderConnectionSettings } from "../../../Actions/Providers";
import { dispatchAlert } from "../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        customer_number: "",
        username: "",
        password: "",
    });
    const [loaderId, setLoaderId] = useState();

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
                    setLoaderId("exla_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "exla_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "exla_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("exla_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "exla_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "exla_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have an Estes Express Lines
                        account to use this application. If you do not have one,
                        contact Estes Express Lines at 866-378-3748, or email{" "}
                        <a
                            href="mailto:customercare@estes-express.com"
                            target="_parent"
                        >
                            customercare@estes-express.com
                        </a>
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../carrier_logos/exla.png"
                                alt="Saia"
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
                                label="Customer number"
                                type="text"
                                min={1}
                                value={settingsState.customer_number}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        customer_number: value,
                                    })
                                }
                                requiredIndicator
                            />

                            <FormLayout.Group>
                                <TextField
                                    label="Username"
                                    type="text"
                                    value={settingsState.username}
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            username: value,
                                        })
                                    }
                                    requiredIndicator
                                />

                                <TextField
                                    label="Password"
                                    type="password"
                                    value={settingsState.password}
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            password: value,
                                        })
                                    }
                                    requiredIndicator
                                />
                            </FormLayout.Group>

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
                                id="exla_test"
                                onClick={() => {
                                    setLoaderId("exla_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "exla_test"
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
                                id="exla_save"
                                onClick={() => {
                                    setLoaderId("exla_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "exla_save"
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
