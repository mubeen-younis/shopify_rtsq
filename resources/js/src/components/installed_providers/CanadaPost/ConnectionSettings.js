import {
    Banner,
    Button,
    Form,
    FormLayout,
    Spinner,
    Loading,
    InlineStack,
    TextField,
    Thumbnail,
    Tooltip,
    Modal,
} from "@shopify/polaris";
import "../provider.css";
import PageSkeleton from "../../PageSkeleton";
import { Fragment, memo, useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { dispatchAlert } from "../../../Actions/Locations";
import { saveProviderConnectionSettings } from "../../../Actions/Providers";
import {
    ALPHA_NUMERIC_AND_SPECIAL_CHARS_REGEX,
    ALPHA_NUMERIC_REGEX,
} from "../../../Constants/constants";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        username: "",
        password: "",
        customer_number: "",
        contract_id: "",
        access_level: 2,
    });
    const [loaderId, setLoaderId] = useState("");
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

    const validateCredsValue = useCallback(() => {
        const fieldKeys = Object.keys(settingsState).filter(
            (key) => !key.includes("access")
        );
        const alphaNumAndSpecCharsKeys = ["password", "contract_id"];
        let pattern = ALPHA_NUMERIC_REGEX,
            errorMsg = "";

        for (const f of fieldKeys) {
            pattern = alphaNumAndSpecCharsKeys.includes(f)
                ? ALPHA_NUMERIC_AND_SPECIAL_CHARS_REGEX
                : pattern;
            const maxLength =
                alphaNumAndSpecCharsKeys.includes(f) || f === "username"
                    ? 256
                    : 30;
            const value = settingsState[f] ?? "";

            if (!value) continue;

            const fieldName = formatFieldName(f);

            if (value.length > maxLength) {
                errorMsg = `${fieldName} can not exceed ${maxLength} characters.`;
                break;
            } else if (!pattern.test(value)) {
                const fieldType =
                    pattern === ALPHA_NUMERIC_REGEX
                        ? "alphanumeric"
                        : "alphanumeric and special";
                errorMsg = `${fieldName} can only contain ${fieldType} characters.`;

                break;
            }
        }

        return errorMsg;
    }, [settingsState, dispatch]);

    const formatFieldName = useCallback((str = "") => {
        if (str === "") return "";
        const keys = str.split("_");

        return (
            keys[0].charAt(0).toUpperCase() +
            keys[0].slice(1) +
            (keys[1] ? " " + keys[1] : "")
        );
    }, []);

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

            const errorMsg = validateCredsValue();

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
            validateCredsValue,
        ]
    );

    return connectionSettings ? (
        <ModalComponent
            title="Connect Provider"
            primaryAction={{
                content: "Save Settings",
                onAction: () => {
                    setLoaderId("canada_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" &&
                    loaderId === "canada_save",
                disabled:
                    alertMessageType === "loading" &&
                    loaderId === "canada_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("canada_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "canada_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "canada_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note! </b> You must have a Canada Post account to use
                        this application. If you do not have one contact Canada
                        Post at 1-877-262-5762 or{" "}
                        <a
                            href="https://www.canadapost-postescanada.ca/cpo/mc/app/prm/signupstep1.jsf"
                            target="_blank"
                            rel="noreferrer"
                        >
                            register online.
                        </a>
                    </Banner>
                    <br />
                    <div className="row align-items-center mt-3">
                        <div className="logo_margin">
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
                                        {/* <Tooltip
                                    preferredPosition="mostSpace"
                                    content="A Contract ID is required to retrieve the discounted rates for the Customer Number provided."
                                >
                                    <Button class="tooltiptext" plain> [ ? ]</Button>
                                </Tooltip> */}


                                        <div class="tooltip">
                                            [ ? ]
                                            <span class="tooltiptext">
                                                A Contract ID is required to
                                                retrieve the discounted rates
                                                for the Customer Number
                                                provided.
                                            </span>
                                        </div>
                                    </p>
                                }
                                type="text"
                            />

                            {/* <FormLayout.Group>
                        <div style={styles}>
                            <InlineStack gap={200} align="end">
                                <Button
                                    variant="primary"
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
                                    variant="primary"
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
                            </InlineStack>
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
