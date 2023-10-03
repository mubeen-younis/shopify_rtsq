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

function ConnectionSettings() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        access_code: "",
        customer_number: "",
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
                <b>Note!</b> You must have Polaris account to use this
                application. If you do not have one, contact Polaris at
                800-409-2269, or request that someone contact you by filling out
                this{" "}
                <a
                    href="https://www.polaristransport.com/en/open-an-account.php"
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
                        source="../../images/polaris.png"
                        alt="Polaris"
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
                        value={settingsState.customer_number}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                customer_number: value,
                            })
                        }
                        label="Customer Number"
                        requiredIndicator
                    />

                    <TextField
                        value={settingsState.access_code}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                access_code: value,
                            })
                        }
                        label="Access Code"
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
                                    setLoaderId("polaris_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "polaris_test"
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
                                id="polaris_save"
                                onClick={() => {
                                    setLoaderId("polaris_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "polaris_save"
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

export default memo(ConnectionSettings);
