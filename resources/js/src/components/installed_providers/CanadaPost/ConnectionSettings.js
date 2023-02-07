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
    Tooltip,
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

    const validateCredsValue = useCallback(() => {
        const ALPHA_NUMERIC_REGEX = /^[a-zA-Z\d]$/g;
        const ALPHA_NUMERIC_AND_SPECIAL_CHARS_REGEX =
            /^[a-zA-Z\d!@#\$%\^\&*\)\(+=._-]$/g;

        const rules = {
            nickname: { length: 30, pattern: ALPHA_NUMERIC_REGEX },
            customer_number: { length: 30, pattern: ALPHA_NUMERIC_REGEX },
            username: { length: 256, pattern: ALPHA_NUMERIC_REGEX },
            password: {
                length: 256,
                pattern: ALPHA_NUMERIC_AND_SPECIAL_CHARS_REGEX,
            },
            contract_id: {
                length: 256,
                pattern: ALPHA_NUMERIC_AND_SPECIAL_CHARS_REGEX,
            },
        };

        let error = false;
        const fieldKeys = Object.keys(settingsState).filter((key) =>
            key.includes("access")
        );
        let pattern = ALPHA_NUMERIC_REGEX;
        const alphaNumKeys = ["password", "contract_id"];

        for (const f of fieldKeys) {
            pattern = f;
        }

        return error;
    }, [settingsState, dispatch, connectionSettings]);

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

            let errorMsg = "";
            const CREDS_REGEX = /^[0-9a-zA-Z]{1,10}$/;
            const fields = {
                customer_number: settingsState.customer_number,
                contract_id: settingsState.contract_id,
            };

            const fieldKeys = Object.keys(fields);
            for (const f of fieldKeys) {
                if (fields[f] !== "" && !CREDS_REGEX.test(fields[f])) {
                    const key = f.split("_");
                    const fieldName =
                        key[0].slice(0, 1).toUpperCase() +
                        key[0].slice(1) +
                        " " +
                        key[1];
                    errorMsg =
                        fieldName + " cannot be more than 10 characters.";

                    break;
                }
            }

            if (error || errorMsg !== "") {
                const alertMsg = error ? message : errorMsg;

                dispatch(dispatchAlert(true, alertMsg, "error"));

                setTimeout(() => {
                    dispatch(dispatchAlert(false, alertMsg, "error"));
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
                    href="https://www.canadapost-postescanada.ca/cpo/mc/app/prm/signupstep1.jsf"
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
                        label={
                            <p>
                                Contract ID{" "}
                                <Tooltip
                                    preferredPosition="mostSpace"
                                    content="This element is required to obtain discounted rates from commercial customers when the customer number field is provided."
                                >
                                    <Button plain> [ ? ]</Button>
                                </Tooltip>
                            </p>
                        }
                        type="text"
                    />

                    <label htmlFor="access_level">
                        Access Level <span style={requiredStyle}>*</span>
                    </label>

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
                        <Stack
                            distribution="trailing"
                            alignment="trailing"
                            spacing="extraTight"
                        >
                            <Button
                                primary
                                id="canada_test"
                                onClick={() => {
                                    setLoaderId("canada_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "canada_test"
                                }
                            >
                                Test Connection
                            </Button>

                            <Button
                                primary
                                id="canada_save"
                                onClick={() => {
                                    setLoaderId("canada_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "canada_save"
                                }
                            >
                                Save Settings
                            </Button>
                        </Stack>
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

const requiredStyle = {
    color: "red",
};

export default memo(ConnectionSettinngs);
