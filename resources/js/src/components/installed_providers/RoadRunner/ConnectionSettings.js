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
} from "@shopify/polaris";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import {
    CONNECTION_BUTTONS_STYLE,
    CONNECTION_BUTTONS_WIDTH,
} from "../../../Constants/constants";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        username: "",
        password: "",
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
                <b>Note!</b> You must have a Roadrunner Freight account to use
                this application. If you do not have one, contact Roadrunner
                Freight at 414-615-1500.
            </Banner>
            <br />
            <div className={"row align-items-center mt-3"}>
                <div style={{ marginLeft: "2rem" }}>
                    <Thumbnail
                        source="../../images/roadrunner.png"
                        alt="RoadRunner Ltl"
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
                        maxLength={50}
                        requiredIndicator
                    />

                    <TextField
                        value={settingsState?.username}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                username: value,
                            })
                        }
                        label="Username"
                        maxLength={100}
                        requiredIndicator
                    />
                    <TextField
                        value={settingsState?.password}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                password: value,
                            })
                        }
                        label="Password"
                        maxLength={100}
                        requiredIndicator
                    />

                    <FormLayout.Group>
                        <div style={CONNECTION_BUTTONS_STYLE}>
                            <Button
                                variant="primary"
                                id="roadrunner_test"
                                onClick={() => {
                                    setLoaderId("roadrunner_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "roadrunner_test"
                                }
                            >
                                Test Connection
                            </Button>
                            <span style={CONNECTION_BUTTONS_WIDTH}>{"  "}</span>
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
