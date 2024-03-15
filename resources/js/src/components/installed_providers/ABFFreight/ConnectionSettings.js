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
    Stack,
    RadioButton,
} from "@shopify/polaris";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        id: "",
        request_as: "shipper",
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
                <b>Note!</b> You must have an ABF Freight account to use this
                application. If you do not have one, contact ABF Freight at
                800-610-5544.
            </Banner>
            <br />
            <div className={"row align-items-center mt-3"}>
                <div style={{ marginLeft: "2rem" }}>
                    <Thumbnail
                        source="../../images/abf.png"
                        alt="ABF Ltl"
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
                        value={settingsState.id}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                id: value,
                            })
                        }
                        label="ID"
                        requiredIndicator
                    />

                    <Stack vertical>
                        <RadioButton
                            label="Accounts are disabled"
                            //helpText="Customers will only be able to check out as guests."
                            checked={settingsState?.request_as === "shipper"}
                            id="shipper"
                            name="accounts"
                            onChange={(value) =>
                                setSettingsState({
                                    ...settingsState,
                                    request_as: "shipper",
                                })
                            }
                        />
                        <RadioButton
                            label="Accounts are optional"
                            //helpText="Customers will be able to check out with a customer account or as a guest."
                            id="third_party"
                            name="accounts"
                            checked={
                                settingsState?.request_as === "third_party"
                            }
                            onChange={(value) =>
                                setSettingsState({
                                    ...settingsState,
                                    request_as: "third_party",
                                })
                            }
                        />
                    </Stack>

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
