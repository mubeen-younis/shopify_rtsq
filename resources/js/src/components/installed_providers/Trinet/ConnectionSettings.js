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
        username: "",
        password: "",
        account_number: "",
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
                    setLoaderId("trinet_save");
                    handleSubmit(null);
                },
                loading:
                    alertMessageType === "loading" &&
                    loaderId === "trinet_save",
                disabled:
                    alertMessageType === "loading" &&
                    loaderId === "trinet_save",
            }}
            secondaryActions={[
                {
                    content: "Test Connection",
                    onAction: () => {
                        setLoaderId("trinet_test");
                        handleSubmit(1);
                    },
                    loading:
                        alertMessageType === "loading" &&
                        loaderId === "trinet_test",
                    disabled:
                        alertMessageType === "loading" &&
                        loaderId === "trinet_test",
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

                            <FormLayout.Group condensed>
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
                            </FormLayout.Group>

                            <TextField
                                label="Account number"
                                // type='number'
                                // min={1}
                                value={settingsState.account_number}
                                onChange={(value) =>
                                    setSettingsState({
                                        ...settingsState,
                                        account_number: value,
                                    })
                                }
                                requiredIndicator
                            />

                            {/* <FormLayout.Group>
						<div className='btns-div' style={btnStyles}>
							<Button
								primary
								id='cdn_test'
								onClick={() => {
									setLoaderId('trinet_test')
									handleSubmit(1)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'trinet_test'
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
									setLoaderId('trinet_save')
									handleSubmit(null)
								}}
								loading={
									alertMessageType === 'loading' &&
									loaderId === 'trinet_save'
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

const btnStyles = {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: "5px",
};

export default memo(ConnectionSettinngs);
