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
    Modal,
    Loading,
} from "@shopify/polaris";
import "../provider.css";
import PageSkeleton from "../../PageSkeleton";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import {
    CONNECTION_BUTTONS_STYLE,
    CONNECTION_BUTTONS_WIDTH,
} from "../../../Constants/constants";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        username: "",
        password: "",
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
                    setLoaderId("roadr_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "roadr_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "roadr_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("roadr_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "roadr_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "roadr_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have a Roadrunner Freight account
                        to use this application. If you do not have one, contact
                        Roadrunner Freight at 414-615-1500.
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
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
                                maxLength={50}
                                showCharacterCount
                                requiredIndicator
                                error={errors?.nickname}
                            />

                            <TextField
                                value={settingsState?.username || ""}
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
                                maxLength={100}
                                showCharacterCount
                                requiredIndicator
                                error={errors?.username}
                            />
                            <TextField
                                value={settingsState?.password || ""}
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
                                maxLength={100}
                                showCharacterCount
                                requiredIndicator
                                error={errors?.password}
                            />

                            {/* <FormLayout.Group>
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
