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

    const handleSubmit = useCallback(
        (testType) => {
            const { settings, error, message } = submitHandler(
                settingsState,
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
                saveProviderConnectionSettings(settings, providerRoute?.route)
            );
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
                                value={settingsState.nickname}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        nickname: value,
                                    })
                                }
                                label="Nickname"
                                type="text"
                                autoFocus
                                requiredIndicator
                            />

                            <TextField
                                value={settingsState.apiKey}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        apiKey: value,
                                    })
                                }
                                label="API key"
                                type="text"
                                requiredIndicator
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
