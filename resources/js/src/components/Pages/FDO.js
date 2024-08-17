import { Fragment, useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Button,
    LegacyCard,
    List,
    Loading,
    Page,
    LegacyStack,
    TextField,
    FormLayout,
    Modal,
} from "@shopify/polaris";
import { dispatchAlert, toggleModalDisplay } from "../../Actions/Locations";
import { connectFdo } from "../../Actions/Actions";
import PageSkeleton from "../../components/PageSkeleton";
import ModalWrapper from "./../../utils/ModalComponent";
import instance from "../../index";

const FDO = () => {
    const [fdoConnectivityState, setFdoConnectivityState] = useState(null),
        [companyId, setCompanyId] = useState(""),
        [loaderId] = useState("fdo_con");

    const { shopOrigin, alertMessageType, host, modal } = useSelector(
        (state) => state.app
    );
    const dispatch = useDispatch();

    const checkFdoConnectivityStatus = useCallback(
        (store_url) => async (dispatch) => {
            dispatch(dispatchAlert(false, null, "loading"));

            try {
                const { data } = await instance.get(
                    "/check_fdo_connectivity_status",
                    {
                        params: {
                            store_url,
                        },
                    }
                );

                if (data.error) {
                    setFdoConnectivityState({
                        connected: false,
                        ...data.data.fdo,
                    });
                } else {
                    setFdoConnectivityState({
                        connected: true,
                        ...data.data.fdo,
                    });
                }

                dispatch(
                    dispatchAlert(
                        false,
                        data.message,
                        data.error ? "error" : "success"
                    )
                );
            } catch (err) {
                dispatch(dispatchAlert(false, null, null));
            }
        },
        []
    );

    useEffect(() => {
        if (!fdoConnectivityState || fdoConnectivityState === null) {
            dispatch(checkFdoConnectivityStatus(shopOrigin));
        }
    }, [
        checkFdoConnectivityStatus,
        dispatch,
        fdoConnectivityState,
        shopOrigin,
    ]);

    const disconnectAccount = useCallback(
        () => async (dispatch) => {
            dispatch(dispatchAlert(false, "", "loading"));

            try {
                const { data } = await instance.post("disconnect_fdo", {
                    store_url: shopOrigin,
                });

                if (!data.error) {
                    setFdoConnectivityState((prevState) => ({
                        ...prevState,
                        connected: false,
                    }));

                    dispatch(toggleModalDisplay(false, ""));
                }

                dispatch(
                    dispatchAlert(
                        true,
                        data.message,
                        data.error ? "error" : "success"
                    )
                );
            } catch (err) {
                dispatch(dispatchAlert(false, "", null));
            }
        },
        [shopOrigin]
    );

    const handleSubmit = useCallback(() => {
        if (companyId === null || companyId.trim() === "") {
            dispatch(dispatchAlert(true, "Please enter company Id.", "error"));
            return;
        }

        dispatch(connectFdo(shopOrigin, host, companyId));
    }, [companyId, dispatch, shopOrigin, host]);

    return fdoConnectivityState !== null ? (
        <Page title="Connect to FreightDesk Online">
            <LegacyCard>
                <LegacyCard.Section>
                    <p>
                        FreightDesk Online{" "}
                        <a
                            href="https://freightdesk.online/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            (freightdesk.online)
                        </a>{" "}
                        is a cloud-based, multi-carrier shipping platform that
                        allows its users to create and manage postal, parcel,
                        and LTL freight shipments. Connect your store to
                        FreightDesk Online and virtually eliminate the need for
                        data entry when shipping orders.{" "}
                        <a
                            href="https://freightdesk.online/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            (Learn more)
                        </a>
                    </p>

                    <p
                        style={{
                            backgroundColor: "rgba(246, 246, 247, 1)",
                            padding: "10px",
                        }}
                    >
                        <strong>Note!</strong> To establish a connection, you
                        must have a FreightDesk Online account. If you don’t
                        have one, click{" "}
                        <a
                            href="https://freightdesk.online/register?trial=true"
                            target="_blank"
                            rel="noreferrer"
                        >
                            here
                        </a>{" "}
                        to register
                    </p>

                    <br />

                    <ModalWrapper
                        title="Disconnect account"
                        open={modal.open && modal.type === "FDO_DISCONNECT"}
                        primaryAction={{
                            content: "Disconnect",
                            onAction: () => dispatch(disconnectAccount()),
                            loading: alertMessageType === "loading",
                            destructive: true,
                        }}
                        secondaryActions={[
                            {
                                content: "Cancel",
                                onAction: () =>
                                    dispatch(toggleModalDisplay(false, "")),
                            },
                        ]}
                        type="FDO_DISCONNECT"
                    >
                        <Modal.Section>
                            <p style={{ fontSize: "1.1em" }}>
                                Are you sure that you want to disconnect
                                account?
                            </p>
                        </Modal.Section>
                    </ModalWrapper>

                    {fdoConnectivityState !== null &&
                    fdoConnectivityState?.connected ? (
                        <LegacyStack
                            distribution="center"
                            alignment="center"
                            spacing="extraLoose"
                            vertical
                        >
                            <p>
                                Connected to FreightDesk Online using
                                FreightDesk Online Account ID{" "}
                                {fdoConnectivityState?.company_id || " "}{" "}
                                <a
                                    href="https://support.eniture.com/what-is-my-freightdesk-online-id"
                                    rel="noreferrer"
                                    target="_blank"
                                >
                                    [ ? ]
                                </a>
                            </p>
                            <Button
                                variant="primary"
                                tone="critical"
                                onClick={() =>
                                    dispatch(
                                        toggleModalDisplay(
                                            true,
                                            "FDO_DISCONNECT"
                                        )
                                    )
                                }
                            >
                                {" "}
                                Disconnect
                            </Button>
                        </LegacyStack>
                    ) : (
                        <Fragment>
                            <LegacyStack
                                alignment="center"
                                distribution="space-between"
                            >
                                <LegacyStack.Item>
                                    <label htmlFor="fdo_input">
                                        FreightDesk Online ID{" "}
                                        <a
                                            href="https://support.eniture.com/what-is-my-freightdesk-online-id"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            [ ? ]
                                        </a>{" "}
                                        <span style={{ color: "red" }}>*</span>
                                    </label>
                                </LegacyStack.Item>

                                <LegacyStack.Item fill>
                                    <FormLayout>
                                        <TextField
                                            value={companyId}
                                            onChange={(e) => setCompanyId(e)}
                                            autoComplete="off"
                                        />
                                    </FormLayout>
                                </LegacyStack.Item>
                            </LegacyStack>

                            <div
                                style={{
                                    marginLeft: "13.2em",
                                    marginTop: "2rem",
                                }}
                            >
                                <Button
                                    primary
                                    loading={
                                        alertMessageType === "loading" &&
                                        loaderId === "fdo_con"
                                    }
                                    onClick={handleSubmit}
                                    disabled={!companyId.length}
                                >
                                    Connect
                                </Button>
                            </div>

                            <br />
                            <LegacyStack vertical>
                                <div
                                    style={{
                                        marginLeft: "13.2em",
                                        marginTop: "2rem",
                                    }}
                                >
                                    <p>
                                        While connecting, Shopify may prompt you
                                        to authorize access to:
                                    </p>

                                    <List type="bullet">
                                        <List.Item>
                                            View Shopify account data
                                        </List.Item>
                                        <List.Item>Manage orders</List.Item>
                                        <List.Item>
                                            Manage your Online Store
                                        </List.Item>
                                        <List.Item>View other data</List.Item>
                                    </List>
                                </div>
                            </LegacyStack>
                        </Fragment>
                    )}
                </LegacyCard.Section>
            </LegacyCard>
        </Page>
    ) : (
        <PageSkeleton>
            <Loading />
        </PageSkeleton>
    );
};

export default FDO;
