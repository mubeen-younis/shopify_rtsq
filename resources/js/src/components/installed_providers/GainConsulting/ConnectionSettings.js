import {
    Button,
    Form,
    FormLayout,
    Spinner,
    TextField,
    Thumbnail,
    Modal,
    Loading,
} from "@shopify/polaris";
import { Fragment, memo, useCallback, useEffect, useState } from "react";
import PageSkeleton from "../../PageSkeleton";
import { useDispatch, useSelector } from "react-redux";
import { dispatchAlert } from "./../../../Actions/Locations";
import { saveProviderConnectionSettings } from "./../../../Actions/Providers";
import useSubmit from "./../../../Hooks/useSubmit";
import ModalComponent from "../../../utils/ModalComponent";
import "../provider.css";

function ConnectionSettinngs() {
    const [settingsState, setSettingsState] = useState({
        nickname: "",
        apiKey: "",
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

    const isFormValid = (testType) => {
        setErrors({});

        let validationErrors = {};

        if (!settingsState.nickname && !testType) {
            validationErrors.nickname = "Nickname is required.";
        }

        if (!settingsState.apiKey && testType) {
            validationErrors.apiKey = "API key is required.";
        }

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return false;
        }
        return true;
    };

    const handleSubmit = useCallback(
        (testType) => {
            if (isFormValid(testType)) {
                const { settings, error, message } = submitHandler(
                    settingsState,
                    testType
                );

                dispatch(
                    saveProviderConnectionSettings(
                        settings,
                        providerRoute?.route
                    )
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
                    <div className={"row align-items-center mt-3"}>
                        <div className="logo_margin">
                            <Thumbnail
                                source="../../images/gainconsulting.png"
                                alt="Gain Consulting"
                                size="large"
                            />
                        </div>
                        {/* <div className={'col-xl-11 text-left'}>
					<span className='Polaris-TextStyle--variationStrong'>
						GainConsulting
					</span>
				</div> */}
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
                                autoFocus
                                requiredIndicator
                                maxLength={50}
                                showCharacterCount
                                error={errors?.nickname}
                            />

                            <TextField
                                value={settingsState.apiKey || ""}
                                onChange={(value) => {
                                    setSettingsState({
                                        ...settingsState,
                                        apiKey: value,
                                    });
                                    if (errors.apiKey) {
                                        setErrors({
                                            ...errors,
                                            apiKey: "",
                                        });
                                    }
                                }}
                                label="API key"
                                type="text"
                                requiredIndicator
                                maxLength={100}
                                showCharacterCount
                                error={errors?.apiKey}
                            />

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
								id='tms_test'
								onClick={() => {
									setLoaderId('tms_test')
									handleSubmit(1)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'tms_test'
								}>
								Test Connection
							</Button>
							<span style={{ display: 'inline-block', width: '5px' }}>
								{' '}
							</span>
							<Button
								primary
								id='tms_save'
								onClick={() => {
									setLoaderId('tms_save')
									handleSubmit(null)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'tms_save'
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
