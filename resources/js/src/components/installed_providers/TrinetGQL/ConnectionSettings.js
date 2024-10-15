import {
    Banner,
    Button,
    Form,
    FormLayout,
    Spinner,
    TextField,
    Thumbnail,
    Modal,
    Loading,
} from "@shopify/polaris";
import PageSkeleton from "../../PageSkeleton";
import "../provider.css";
import { Fragment, memo, useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    ALPHA_NUMERIC_AND_SPECIAL_CHARS_REGEX,
    ALPHA_NUMERIC_REGEX,
} from "../../../Constants/constants";
import { dispatchAlert } from "./../../../Actions/Locations";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        username: "",
        password: "",
        contact_id: "",
    });
    const [loaderId, setLoaderId] = useState();
    const submitHandler = useSubmit();

    const [errors, setErrors] = useState({});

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
        const fieldKeys = Object.keys(settingsState);
        const alphaNumAndSpecCharsKeys = ["password", "contact_id"];
        let pattern = ALPHA_NUMERIC_REGEX,
            errorMsg = "";

        for (const f of fieldKeys) {
            pattern = alphaNumAndSpecCharsKeys.includes(f)
                ? ALPHA_NUMERIC_AND_SPECIAL_CHARS_REGEX
                : pattern;
            const maxLength =
                alphaNumAndSpecCharsKeys.includes(f) || f === "username"
                    ? f === "contact_id"
                        ? 10
                        : 256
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

    const isFormValid = (testType)=>{
        setErrors({});


        let validationErrors = {};

        if (!settingsState.nickname && !testType) {
            validationErrors.nickname = "Nickname is required.";
        }

        if (!settingsState.username && testType) {
            validationErrors.username = "Username is required.";
        }
        if (!settingsState.password && testType) {
            validationErrors.password = "Password is required.";
        }
        if (!settingsState.contact_id && testType) {
            validationErrors.contact_id = "Contact ID is required.";
        }

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return false;

        }
        return true;
    }

    const handleSubmit = useCallback(
        (testType) => {
            if (isFormValid(testType)){
            const { settings, error, message } = submitHandler(
                settingsState,
                testType
            );

            const erroMsg = validateCredsValue();

            dispatch(
                saveProviderConnectionSettings(settings, providerRoute?.route)
            );
        }
        },
        [submitHandler, settingsState, dispatch, providerRoute?.route]
    );

    return connectionSettings ? (
        <ModalComponent
            title="Connect Provider"
            primaryAction={{
                content: "Save",
                onAction: () => {
                    setLoaderId("tms_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "tms_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "tms_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("tms_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "tms_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "tms_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have a Trinet account to use this
                        application. If you do not have one then{" "}
                        <a
                            href="http://trinettransportation.wufoo.com/forms/opening-an-account/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            register online{" "}
                        </a>
                        for Trinet account.
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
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
                                value={settingsState.nickname || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        nickname: value,
                                    })
                                    if (errors.nickname) {
                                        setErrors({
                                            ...errors,
                                            nickname: "",
                                        });
                                    }
                                }}
                                label="Nickname"
                                type="text"
                                autoFocus
                                requiredIndicator
                                maxLength={50}
                                showCharacterCount
                                error={errors?.nickname}
                            />

                            <TextField
                                value={settingsState.username || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        username: value,
                                    })
                                    if (errors.username) {
                                        setErrors({
                                            ...errors,
                                            username: "",
                                        });
                                    }
                                }}
                                label="Username"
                                type="text"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.username}
                            />

                            <TextField
                                value={settingsState.password || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        password: value,
                                    })
                                    if (errors.password) {
                                        setErrors({
                                            ...errors,
                                            password: "",
                                        });
                                    }
                                }}
                                label="Password"
                                type="text"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.password}
                            />

                            <TextField
                                value={settingsState.contact_id || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        contact_id: value,
                                    })
                                    if (errors.contact_id) {
                                        setErrors({
                                            ...errors,
                                            contact_id: "",
                                        });
                                    }
                                }}
                                label="Contact ID"
                                type="text"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.contact_id}
                            />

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
                                variant="primary"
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
