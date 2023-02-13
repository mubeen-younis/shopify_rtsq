import {
    Button,
    Form,
    FormLayout,
    Spinner,
    TextField,
    Thumbnail,
} from "@shopify/polaris";
import { Fragment, memo, useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { dispatchAlert } from "./../../../Actions/Locations";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import useSubmit from "./../../../Hooks/useSubmit";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        username: "",
        password: "",
        contact_id: "",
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
            <div className={"row align-items-center mt-3"}>
                <div style={{ marginLeft: "2rem" }}>
                    <Thumbnail
                        source="../../images/trinet.png"
                        alt="Trinet"
                        size="large"
                    />
                </div>
            </div>
            <br />

            <Form>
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
                        autoFocus
                        requiredIndicator
                    />

                    <TextField
                        value={settingsState.username}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                username: value,
                            })
                        }
                        label="Username"
                        type="text"
                        requiredIndicator
                    />

                    <TextField
                        value={settingsState.password}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                password: value,
                            })
                        }
                        label="Password"
                        type="text"
                        requiredIndicator
                    />

                    <TextField
                        value={settingsState.contact_id}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                contact_id: value,
                            })
                        }
                        label="Contact ID"
                        type="text"
                        requiredIndicator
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
                                id="triql_test"
                                onClick={() => {
                                    setLoaderId("triql_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "triql_test"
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
                                id="tms_save"
                                onClick={() => {
                                    setLoaderId("tms_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "tms_save"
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
