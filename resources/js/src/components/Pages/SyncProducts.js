import { Fragment, useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Button,
    Card,
    Page,
    InlineStack,
    TextField,
    FormLayout,
    Text,
    SkeletonPage,
    Layout,
    SkeletonBodyText,
    SkeletonDisplayText,
    BlockStack,
} from "@shopify/polaris";
import { dispatchAlert } from "../../Actions/Locations";
import { getStoreOwnerInfo, syncProducts } from "../../Actions/Actions";
import PageSkeleton from "../../components/PageSkeleton";
import AppBridgeLoaderComponent from "../../utils/AppBridgeLoaderComponent";

const SyncProducts = () => {
    const [notificationEmail, setNotificationEmail] = useState(""),
        [loaderId] = useState("sync_prod_loader");
    const dispatch = useDispatch();
    const { shopOrigin, alertMessageType, storeOwnerInfo } = useSelector(
        (state) => state.app
    );

    useEffect(() => {
        dispatch(getStoreOwnerInfo(shopOrigin));
    }, [dispatch, shopOrigin]);

    useEffect(() => {
        if (storeOwnerInfo && storeOwnerInfo?.email !== notificationEmail) {
            setNotificationEmail(storeOwnerInfo.email || "");
        }
    }, [storeOwnerInfo]);

    const handleSubmit = useCallback(async () => {
        if (!notificationEmail || !notificationEmail.trim().length) {
            dispatch(
                dispatchAlert(true, "Please enter notification email.", "error")
            );
            return;
        }

        dispatch(syncProducts(shopOrigin, notificationEmail));
    }, [notificationEmail, dispatch, shopOrigin]);

    const handleChange = (e) => {
        setNotificationEmail(e);
    };

    return storeOwnerInfo ? (
        <Page title="Sync Products">
            <Card>
                <p>
                    The app detects that you have one or more other quoting apps
                    from Eniture Technology. The convention used to name these
                    apps usually begins with the shipping provider's name
                    followed by "Small Package Quotes" or "LTL Freight Quotes".
                    If you'd like to copy the product shipping parameters from
                    the other apps, click on the Sync button below. Enter your
                    email address to receive a notification when the syncing
                    process is complete.
                </p>
                <br />

                {!storeOwnerInfo?.status || storeOwnerInfo.status === 0 ? (
                    <Fragment>
                        <InlineStack blockAlign="center" gap={200}>
                            <InlineStack>
                                <label htmlFor="fdo_input">
                                    Notification email address
                                </label>

                                {/* <TextField
                                    label="Notification email address"
                                    value={value}
                                    onChange={handleChange}
                                    autoComplete="off"
                                /> */}
                            </InlineStack>

                            <InlineStack>
                                <FormLayout>
                                    <TextField
                                        value={notificationEmail}
                                        onChange={(e) => handleChange(e)}
                                        autoComplete="off"
                                        type="text"
                                    />
                                </FormLayout>
                            </InlineStack>
                            <Button
                                variant="primary"
                                size="large"
                                loading={
                                    alertMessageType === "loading" &&
                                    loaderId === "sync_prod_loader"
                                }
                                onClick={handleSubmit}
                                disabled={!notificationEmail.length}
                            >
                                Sync products
                            </Button>
                        </InlineStack>
                    </Fragment>
                ) : (
                    <Text variant="headingLg" as="p" fontWeight="semibold">
                        Syncing products shipping parameters is in progress.
                    </Text>
                )}
            </Card>
        </Page>
    ) : (

        <SkeletonPage>
        <Layout>
            <Layout.Section>
            <BlockStack gap={400}>
                <Card>
                    <BlockStack gap={300}>
                        <SkeletonBodyText lines={5} />

                        <BlockStack gap={300}>

                                    <SkeletonDisplayText />









                        </BlockStack>
                    </BlockStack>
                </Card>

                </BlockStack>

            </Layout.Section>
        </Layout>
    </SkeletonPage>


        // <PageSkeleton>
        //     <AppBridgeLoaderComponent />
        // </PageSkeleton>
    );
};

export default SyncProducts;
