import { useState, useCallback, memo, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Form,
    FormLayout,
    TextField,
    Thumbnail,
    Button,
    Spinner,
    Banner,
    Modal,
    Loading,
} from "@shopify/polaris";
import PageSkeleton from "../../PageSkeleton";
import "../provider.css";
import { saveProviderConnectionSettings } from "../../../Actions/Providers";
import { dispatchAlert } from "../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        account_number: "",
        username: "",
        password: "",
        odfl_post_code: "",
    });
    const [loaderId, setLoaderId] = useState();

    const [errors, setErrors] = useState({});

    const dispatch = useDispatch();
    const { connectionSettings, providerRoute, alertMessageType } = useSelector(
        (state) => state.app
    );
    const submitHandler = useSubmit();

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

        if (!settingsState.account_number && testType) {
            validationErrors.account_number = "Customer account number is required.";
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
                    setLoaderId("odfl_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "odfl_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "odfl_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("odfl_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "odfl_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "odfl_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have an Old Dominion Freight Lines
                        account to use this application. if you don't have one,
                        contact Old Dominion Freight Lines at 800-235-5569, or
                        email{" "}
                        <a
                            href="mailto:customer.service@odfl.com"
                            target="_blank"
                        >
                            customer.service@odfl.com
                        </a>
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../carrier_logos/odfl.png"
                                alt="ODFL"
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
                                requiredIndicator
                                maxLength={50}
                                showCharacterCount
                                error={errors?.nickname}
                            />

                            <TextField
                                label="Customer account number"
                                type="number"
                                min={1}
                                value={settingsState.account_number || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        account_number: value,
                                    })
                                    if (errors.account_number) {
                                        setErrors({
                                            ...errors,
                                            account_number: "",
                                        });
                                    }
                                }}
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.account_number}
                            />

                            <FormLayout.Group>
                                <TextField
                                    label="Username"
                                    type="text"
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
                                    requiredIndicator
                                    maxLength={100}
                                    showCharacterCount
                                    error={errors?.username}
                                />

                                <TextField
                                    label="Password"
                                    type="password"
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
                                    requiredIndicator
                                    maxLength={100}
                                    showCharacterCount
                                    error={errors?.password}
                                />
                            </FormLayout.Group>

                            <TextField
                                label="Billing postal code"
                                type="text"
                                value={settingsState.odfl_post_code || ""}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        odfl_post_code: value,
                                    })
                                }
                                maxLength={100}
                                showCharacterCount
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
                                id="fx_test"
                                onClick={() => {
                                    setLoaderId("fx_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "fx_test"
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
                                id="fx_save"
                                onClick={() => {
                                    setLoaderId("fx_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "fx_save"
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
