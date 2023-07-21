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

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        randl_account_number: "",
        user_name: "",
        password: "",
        authentication_key: "",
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
                <b>Note!</b> Note! You must have an R+L Carriers account to use
                this application. If you do not have one, contact R+L Carriers
                at 800-543-5589, or request that someone contact you by filling
                out this{" "}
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
                <div style={{ marginLeft: "2rem" }}>
                    <Thumbnail
                        source="../../images/randl.png"
                        alt="R&L Carriers"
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
                        value={settingsState.randl_account_number}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                randl_account_number: value,
                            })
                        }
                        label="Account Number"
                    />
                    <TextField
                        value={settingsState.user_name}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                user_name: value,
                            })
                        }
                        label="Username"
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
                        requiredIndicator
                    />
                    <TextField
                        value={settingsState.authentication_key}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                authentication_key: value,
                            })
                        }
                        label="Authentication Key"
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
                                primary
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
