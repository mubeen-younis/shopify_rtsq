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

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        api_key: "",
        account_number: "",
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

        if (!settingsState.api_key && testType) {
            validationErrors.api_key = "Api key is required.";
        }
        if (!settingsState.account_number && testType) {
            validationErrors.account_number = "Account number is required.";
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
                    setLoaderId("el_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" && loaderId === "el_save",
                disabled:
                    alertMessageType === "loading" && loaderId === "el_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("el_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "el_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "el_test",
                },
            ]}
            large={true}
            type="PROVIDER_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                <Fragment>
                    <Banner status="info">
                        <b>Note!</b> You must have a freight enabled Echo Global
                        Logistics account to use this application. If you do not
                        have one,{" "}
                        <a
                            href="https://www.echo.com/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            register online.
                        </a>
                        .
                    </Banner>
                    <br />
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/elog.svg"
                                alt="Echo"
                                size="large"
                            />
                        </div>
                    </div>
                    <br />
                    <Form onSubmit={handleSubmit}>
                        <FormLayout>
                            <TextField
                                value={settingsState.nickname}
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
                                error={errors?.nickname}
                            />

                            <FormLayout.Group condensed>
                                <TextField
                                    value={settingsState.api_key}
                                    onChange={(value) => {
                                        setSettingsState({
                                            ...settingsState,
                                            api_key: value,
                                        })
                                        if (errors.api_key) {
                                            setErrors({
                                                ...errors,
                                                api_key: "",
                                            });
                                        }
                                    }}
                                    label="API key"
                                    type="text"
                                    requiredIndicator
                                    error={errors?.api_key}
                                />

                                <TextField
                                    value={settingsState.account_number}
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
                                    label="Account number"
                                    type="text"
                                    requiredIndicator
                                    error={errors?.account_number}
                                />
                            </FormLayout.Group>

                            {/* <FormLayout.Group>
						<div
							style={{
								display: 'flex',
								justifyContent: 'flex-end',
								alignItems: 'center',
								marginTop: '5px',
							}}>
							<Button
								primary
								id='cdn_test'
								onClick={() => {
									setLoaderId('cdn_test')
									handleSubmit(1)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'cdn_test'
								}>
								Test Connection
							</Button>
							<span style={{ display: 'inline-block', width: '5px' }}>
								{' '}
							</span>
							<Button
								primary
								id='cdn_save'
								onClick={() => {
									setLoaderId('cdn_save')
									handleSubmit(null)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'cdn_save'
								}>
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
