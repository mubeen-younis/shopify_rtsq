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
import PageSkeleton from "../../PageSkeleton";
import "../provider.css";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";

function ConnectionSettings() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        access_code: "",
        customer_number: "",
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

        if (!settingsState.customer_number && testType) {
            validationErrors.customer_number = "Customer number is required.";
        }
        if (!settingsState.access_code && testType) {
            validationErrors.access_code = "Access code is required.";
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
                    setLoaderId("ct_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "ct_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "ct_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("ct_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "ct_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "ct_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have Central Transport account to
                        use this application. If you do not have one, contact
                        Central Transport at (586) 467-1900 or{" "}
                        <a
                            href="https://www.centraltransport.com/company/my-central-account"
                            target="_blank"
                        >
                            register online
                        </a>
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/ctii.png"
                                alt="Central Transport"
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
                                value={settingsState.customer_number || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        customer_number: value,
                                    })
                                    if (errors.customer_number) {
                                        setErrors({
                                            ...errors,
                                            customer_number: "",
                                        });
                                    }
                                }}
                                label="Customer Number"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.customer_number}
                            />

                            <TextField
                                value={settingsState.access_code || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        access_code: value,
                                    })
                                    if (errors.access_code) {
                                        setErrors({
                                            ...errors,
                                            access_code: "",
                                        });
                                    }
                                }}
                                label="Access Code"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.access_code}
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
                                id="chr_test"
                                onClick={() => {
                                    setLoaderId("ct_test");
                                    handleSubmit(1);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "ct_test"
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
                                id="ct_save"
                                onClick={() => {
                                    setLoaderId("ct_save");
                                    handleSubmit(null);
                                }}
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "ct_save"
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

export default memo(ConnectionSettings);
