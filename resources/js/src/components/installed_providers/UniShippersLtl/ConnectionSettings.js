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
} from "@shopify/polaris";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";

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
        <Fragment>
            <Banner status="info">
                <b>Note!</b> You must have a Unishippers Freight account to use
                this application. If you do not have one, click{" "}
                <a
                    href="https://www.unishippers.com/request-account"
                    target="_blank"
                    rel="noreferrer"
                >
                    here to access the new account request form.
                </a>
            </Banner>
            <br />
            <div className={"row align-items-center mt-3"}>
                <div style={{ marginLeft: "2rem" }}>
                    <Thumbnail
                        source="../../images/unishipper.png"
                        alt="UniShippers Ltl"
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
                        value={settingsState.client_id}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                client_id: value,
                            })
                        }
                        label="Client ID"
                        requiredIndicator
                    />

                    <TextField
                        value={settingsState.uniship_client_secret}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                uniship_client_secret: value,
                            })
                        }
                        label="Client secret"
                        requiredIndicator
                    />
                    <TextField
                        value={settingsState.uniship_username}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                uniship_username: value,
                            })
                        }
                        label="Username"
                    />
                    <TextField
                        value={settingsState.uniship_password}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                uniship_password: value,
                            })
                        }
                        label="Password"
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

                    <FormLayout.Group>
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
                                primary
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
                                Save Settings
                            </Button>
                        </div>
                    </FormLayout.Group>
                </FormLayout>
            </Form>
        </Fragment>
    ) : (
        <div style={{ textAlign: "center" }}>
            <Spinner />
        </div>
    );
}

export default memo(ConnectionSettinngs);
