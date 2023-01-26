import { Fragment, memo, useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Banner,
    Button,
    ChoiceList,
    Form,
    FormLayout,
    RadioButton,
    Spinner,
    Stack,
    TextField,
    Thumbnail,
} from "@shopify/polaris";
import { saveProviderConnectionSettings } from "../../../Actions/Providers";
import { dispatchAlert } from "../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        username: "",
        password: "",
        customer_number: "",
        contract_id: "",
        access_level: 1,
    });
    const [loaderId, setLoaderId] = useState("");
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
        }
    }, [connectionSettings]);

    const handleSubmit = useCallback(
        (testType) => {
            const tempSettings = {
                nickname: settingsState.nickname,
                username: settingsState.username,
                password: settingsState.password,
                customer_number: settingsState.customer_number,
                access_level: settingsState.access_level,
            };
            const { settings, error, message } = submitHandler(
                tempSettings,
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
                saveProviderConnectionSettings(
                    {
                        ...connectionSettings,
                        ...settings,
                        contract_id: settingsState.contract_id,
                    },
                    providerRoute?.route
                )
            );
        },
        [
            submitHandler,
            settingsState,
            dispatch,
            connectionSettings,
            providerRoute?.route,
        ]
    );

    return connectionSettings ? (
        <Fragment>
            <Banner status="info">
                <b>Note! </b> You must have a Canada Post account to use this
                application. If you do not have one contact Canada Post at
                1-877-262-5762 or{" "}
                <a
                    href="www.ups.com/one-to-one/login"
                    target="_blank"
                    rel="noreferrer"
                >
                    register online.
                </a>
            </Banner>
            <br />
            <div className={"row align-items-center mt-3"}>
                <div
                    style={{
                        marginLeft: "2rem",
                    }}
                >
                    <Thumbnail
                        source="../../images/canada-post.png"
                        alt="UPS Small"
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
                        type="password"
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
                        type="text"
                        requiredIndicator
                    />

                    <TextField
                        value={settingsState.contract_id}
                        onChange={(value) =>
                            setSettingsState({
                                ...settingsState,
                                contract_id: value,
                            })
                        }
                        label="Conatract ID"
                        type="text"
                    />

                    <label htmlFor="access_level">Access Level *</label>

                    <Stack spacing="extraLoose">
                        <RadioButton
                            label="Testing"
                            id="testing"
                            name="access_level"
                            checked={settingsState.access_level === 1}
                            onChange={() =>
                                setSettingsState((prevState) => ({
                                    ...prevState,
                                    access_level: 1,
                                }))
                            }
                        />
                        <RadioButton
                            label="Production"
                            id="production"
                            name="access_level"
                            checked={settingsState.access_level === 2}
                            onChange={() =>
                                setSettingsState((prevState) => ({
                                    ...prevState,
                                    access_level: 2,
                                }))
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
                                    setLoaderId("ups_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "ups_save"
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

/* const selectStyles = {
	marginBottom: '20px !important',
} */

export default memo(ConnectionSettinngs);
