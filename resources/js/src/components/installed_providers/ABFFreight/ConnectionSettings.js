import { useState, useCallback, memo, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import "../provider.css";
import {
    Form,
    FormLayout,
    TextField,
    Banner,
    Thumbnail,
    Spinner,
    BlockStack,
    RadioButton,
    Loading,
    Label,
    Modal,
    InlineError,
} from "@shopify/polaris";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import { dispatchAlert } from "./../../../Actions/Locations";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";
import PageSkeleton from "../../PageSkeleton";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        id: "",
        request_as: "shipper",
        weight_base_account: "0",
    });
    const [loaderId, setLoaderId] = useState();


    const [errors, setErrors] = useState({});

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



    // const handleSubmit = useCallback(
    //     (testType) => {
    //         const { settings, error, message } = submitHandler(
    //             settingsState,
    //             testType
    //         );

    //         if (error) {
    //             dispatch(dispatchAlert(true, message, "error"));

    //             setTimeout(() => {
    //                 dispatch(dispatchAlert(false, message, "error"));
    //             }, 3000);
    //             return;
    //         }

    //         dispatch(
    //             saveProviderConnectionSettings(settings, providerRoute?.route)
    //         );
    //     },
    //     [submitHandler, settingsState, dispatch, providerRoute?.route]
    // );

    const isFormValid = (testType)=>{
        setErrors({});


        let validationErrors = {};

        if (!settingsState.nickname && !testType) {
            validationErrors.nickname = "Nickname is required.";
        }

        if (!settingsState.id && testType) {
            validationErrors.id = "ID is required.";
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
                    setLoaderId("uniship_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" &&
                    loaderId === "uniship_save",
                disabled:
                    alertMessageType === "loading" &&
                    loaderId === "uniship_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("uniship_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "uniship_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "uniship_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner tone="info">
                        <b>Note!</b> You must have an ABF Freight account to use
                        this application. If you do not have one, contact ABF
                        Freight at 800-610-5544.
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/abfs.png"
                                alt="ABF Ltl"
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
                                    });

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
                                value={settingsState.id || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        id: value,
                                    });
                                    if (errors.id) {
                                        setErrors({
                                            ...errors,
                                            id: "",
                                        });
                                    }
                                }}
                                label="ID"
                                maxLength={100}
                                showCharacterCount
                                requiredIndicator
                                error={errors?.id}
                            />

                            <BlockStack gap={200}>
                                <Label>Request LTL freight quotes as:</Label>
                                <RadioButton
                                    label="shipper"
                                    checked={
                                        settingsState?.request_as === "shipper"
                                    }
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
                                    label="3rd party"
                                    id="third_party"
                                    name="accounts"
                                    checked={
                                        settingsState?.request_as ===
                                        "third_party"
                                    }
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            request_as: "third_party",
                                        })
                                    }
                                />
                            </BlockStack>

                            <BlockStack gap={200}>
                                <Label>ABF rates my freight on weight:</Label>
                                <RadioButton
                                    label="and freight class."
                                    checked={
                                        settingsState?.weight_base_account ===
                                        "0"
                                    }
                                    id="freightOnly"
                                    name="weight_base_account"
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            weight_base_account: "0",
                                        })
                                    }
                                />
                                <RadioButton
                                    label="freight class, and dimensions."
                                    id="freightAndDimensions"
                                    name="weight_base_account"
                                    checked={
                                        settingsState?.weight_base_account ===
                                        "1"
                                    }
                                    onChange={(value) =>
                                        setSettingsState({
                                            ...settingsState,
                                            weight_base_account: "1",
                                        })
                                    }
                                />
                                {settingsState?.weight_base_account == "1" && (
                                    <p className="redLabel">
                                        {" "}
                                        Use of the Pallets feature will be
                                        required for your account.
                                    </p>
                                )}
                            </BlockStack>

                            {/* <FormLayout.Group>
                                <div >
                                    <Button
                                        variant="primary"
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

                                    >
                                        {" "}
                                    </span>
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
