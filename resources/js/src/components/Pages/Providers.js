import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Button,
    Page,
    Spinner,
    EmptyState,
    InlineStack,
    TextField,
    Thumbnail,
    Card,
    Text,
    BlockStack,
    IndexTable,
    useIndexResourceState,
} from "@shopify/polaris";
import "./pages.css";
import "@shopify/polaris/build/esm/styles.css";
import { dispatchAlert, toggleModalDisplay } from "../../Actions/Locations";
import {
    getInstalledProviders,
    getProviderConnectionSettings,
    getProviders,
    updateInstalledProviderStatus,
} from "../../Actions/Providers";

import axios from "../../index";
import { providerComponent } from "../../utils/ProviderComponent";
import { useAppBridge } from "@shopify/app-bridge-react";
import "../../Constants/constants";
import RendorProvider from "../RendorProvider";

function Providers() {
    const [manageProviderActive, setManageProviderActive] = useState(false);
    const [taggedWith, setTaggedWith] = useState(null),
        [queryValue, setQueryValue] = useState(null),
        [search, setSearch] = useState(""),
        [component, setComponent] = useState(0),
        [quoteComponent, setQuoteComponent] = useState(""),
        [loaderId, setLoaderId] = useState(""),
        [QuoteloaderId, setQuoteLoaderId] = useState(""),
        [carrierDetails, setCarrierDetails] = useState({
            slug: null,
            id: null,
            action: "quote",
        });

    const dispatch = useDispatch();
    const {
        providers,
        shopOrigin,
        installedProviders,
        alertMessageType,
        filteredInstalledProviders,
        filteredProviders,
        modal,
    } = useSelector((state) => state.app);

    useEffect(() => {
        if (!installedProviders && shopOrigin)
            dispatch(getInstalledProviders(shopOrigin));

        if (!providers && shopOrigin) dispatch(getProviders());

        return () => dispatch(toggleModalDisplay(false, ""));
    }, [dispatch, shopOrigin, providers, installedProviders]);

    const toggleManageProviderActive = useCallback(
        () =>
            setManageProviderActive(
                (manageProviderActive) => !manageProviderActive
            ),
        []
    );
    const shopify = useAppBridge();

    const loadComponent = useCallback(
        async (slug, action) => {
            if (action === "edit") {
                setComponent(providerComponent(slug));
            } else if (action === "add") {
                setComponent(null);

                try {
                    dispatch(dispatchAlert(false, null, "loading"));

                    const { data } = await axios.post(
                        "is_allowed_to_add_provider",
                        {
                            store_url: shopOrigin,
                            slug,
                        }
                    );

                    if (!data.error) setComponent(providerComponent(slug));

                    dispatch(
                        dispatchAlert(
                            data.error,
                            data.message,
                            data.error ? "error" : "success"
                        )
                    );
                } catch (err) {
                    dispatch(dispatchAlert(false, "", null));
                }
            }
        },
        [dispatch, shopOrigin]
    );

    // const handleQueryValueChange = useCallback(
    //     (value) => setQueryValue(value),
    //     []
    // );

    const handleTaggedWithRemove = useCallback(() => setTaggedWith(null), []);

    const handleQueryValueRemove = useCallback(() => {
        setQueryValue(null);
        dispatch({
            type: "FILTER_INSTALLED_PROVIDERS",
            payload: "",
        });
    }, [dispatch]);

    // const handleClearAll = useCallback(() => {
    //     handleTaggedWithRemove();
    //     handleQueryValueRemove();
    // }, [handleQueryValueRemove, handleTaggedWithRemove]);

    const carrierSlugs = {
        GC_SLUG: "TmsLogistics",
        TQL_SLUG: "Tql",
        FREIGHTQUOTE_SLUG: "FreightQuote",
        ECHO_SLUG: "EchoLogistics",
        REDHAWK_SLUG: "Redhawk",
        PRIORITY_SLUG: "Priority",
        FREIGHTQUOTE_CHR_SLUG: "FreightQuoteCHR",
        UNISHIPPERS_LTL_SLUG: "UniShippersLtl",
    };

    const carrierSlugsValues = Object.values(carrierSlugs);

    const loadQuoteComponent = async (id, slug, action) => {
        setQuoteComponent(slug);
    };

    const selectedInstalledProviders =
        filteredInstalledProviders ?? installedProviders;

    const selectedProviders = filteredProviders ?? providers;

    const resourceName = {
        singular: "provider",
        plural: "providers",
    };

    // const { selectedResources, allResourcesSelected, handleSelectionChange } =
    //     useIndexResourceState(selectedInstalledProviders);

    const rows = selectedInstalledProviders.map((provider, index) => ({
        id: provider.uuid,

        carrier_image: (
            <img
                className="enabled_provider_img"
                alt={provider.name}
                src={`images/${provider.image}`}
            />
        ),

        nickname: provider.nickname,

        actions: (
            <InlineStack gap="400" align="end">
                {carrierSlugsValues.includes(provider.slug) && (
                    // <div className="setting_btn">
                    <Button
                        variant="plain"
                        size="large"
                        primary
                        loading={
                            alertMessageType === "loading" &&
                            loaderId === "carrier-" + provider.uuid
                        }
                        onClick={() => {
                            setLoaderId("carrier-" + provider.uuid);
                            setQuoteComponent(null);

                            setCarrierDetails((prevState) => ({
                                ...prevState,
                                id: provider.uuid,
                                slug: provider.slug,
                                action: "carrier",
                            }));

                            loadQuoteComponent(
                                provider.uuid,
                                provider.slug,
                                "carrier"
                            );

                            dispatch(toggleModalDisplay(true, "QUOTE_MODAL"));
                        }}
                    >
                        Carriers
                    </Button>

                    // </div>
                )}
                {/* <div className="setting_btn"> */}
                <Button
                    variant="plain"
                    size="large"
                    primary
                    loading={
                        alertMessageType === "loading" &&
                        loaderId === "quote-" + provider.uuid
                    }
                    onClick={() => {
                        setLoaderId("quote-" + provider.uuid);

                        setQuoteComponent(null);

                        setCarrierDetails((prevState) => ({
                            ...prevState,
                            id: provider.uuid,
                            slug: provider.slug,
                            action: "quote",
                        }));

                        loadQuoteComponent(
                            provider.uuid,
                            provider.slug,
                            "quote"
                        );

                        dispatch(toggleModalDisplay(true, "QUOTE_MODAL"));
                    }}
                >
                    Quote settings
                </Button>

                {/* </div> */}
                {/* <div className="setting_btn"> */}

                <Button
                    variant="plain"
                    size="slim"
                    key={provider.nickname}
                    loading={
                        alertMessageType === "loading" &&
                        loaderId === "conn-" + provider.uuid
                    }
                    onClick={() => {
                        setLoaderId("conn-" + provider.uuid);

                        loadComponent(provider.slug, "edit");

                        dispatch(getProviderConnectionSettings(provider.uuid));
                        dispatch({
                            type: "SET_PROVIDER_ROUTE",
                            payload: {
                                route: provider.route,
                                id: provider.id,
                                installed_provider_id: provider.uuid,
                            },
                        });
                        dispatch(toggleModalDisplay(true, "PROVIDER_MODAL"));
                    }}
                >
                    Connection settings
                </Button>

                {/* </div> */}

                {/* <InlineStack> */}
                <Button
                    variant="primary"
                    tone={provider.status === 1 ? "critical" : "success"}
                    key={provider.uuid}
                    id={provider.uuid}
                    size="slim"
                    onClick={() => {
                        setLoaderId(provider.uuid);

                        dispatch(
                            updateInstalledProviderStatus(
                                provider.uuid,
                                provider.status === 0 ? 1 : 0,
                                shopOrigin
                            )
                        );
                    }}
                    loading={
                        alertMessageType === "loading" &&
                        loaderId === provider.uuid
                    }
                >
                    {provider.status === 1 ? "Deactivate" : "Activate"}
                </Button>
                {/* </InlineStack> */}
            </InlineStack>
        ),
    }));

    const { selectedResources, allResourcesSelected, handleSelectionChange } =
        useIndexResourceState(selectedProviders);

    const rowMarkup = selectedProviders?.map(
        ({ id, name, image, slug, route }) => (
            <IndexTable.Row
                id={id}
                key={id}
                selected={selectedResources.includes(id)}
            >
                <IndexTable.Cell>
                    <Thumbnail source={`/images/${image}`} alt={name} />
                </IndexTable.Cell>

                <IndexTable.Cell>
                    <Text variant="bodyMd" fontWeight="bold" as="span">
                        {name}
                    </Text>
                </IndexTable.Cell>

                <IndexTable.Cell>
                    <Button
                        variant="plain"
                        size="large"
                        primary
                        onClick={() => {
                            setLoaderId(slug);
                            dispatch(
                                toggleModalDisplay(true, "PROVIDER_MODAL")
                            );
                            loadComponent(slug, "add");

                            dispatch({
                                type: "SET_PROVIDER_ROUTE",
                                payload: {
                                    route: route,
                                    id: id,
                                },
                            });
                            dispatch({
                                type: "GET_PROVIDER_CONNECTION_SETTINGS",
                                payload: {},
                            });
                        }}
                        loading={
                            component === null &&
                            loaderId === slug &&
                            alertMessageType === "loading"
                        }
                    >
                        Add account
                    </Button>
                </IndexTable.Cell>
            </IndexTable.Row>
        )
    );

    return (
        <Page title="Providers">
            <Text variant="headingMd" as="h6">
                Installed Providers
            </Text>
            <BlockStack gap="50">
                <Text as="p" fontWeight="medium">
                    Current plan: Standard
                </Text>
                <Text as="p" fontWeight="medium">
                    Enable upto 3 providers. Click on Plans in the navigation
                    menu to change the active plan.
                </Text>
            </BlockStack>
            <br />
            <Card>
                {selectedInstalledProviders?.length === 0 ? (
                    <BlockStack inlineAlign="center" align="center" gap={400}>
                        {/* <Text variant="headingLg" as="h5">
                            No installed providers found.
                        </Text>
                        <Text variant="bodyMd">
                            Add one from the list of available providers below.
                        </Text> */}
                        <div style={{ height: "310px" }}>
                            <EmptyState
                                heading="No providers installed"
                                image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                            >
                                <p>
                                    Add one from the list of available providers
                                    below.
                                </p>
                            </EmptyState>
                        </div>
                    </BlockStack>
                ) : (
                    <IndexTable
                        resourceName={{
                            singular: "provider",
                            plural: "providers",
                        }}
                        itemCount={selectedInstalledProviders.length}
                        selectable={false}
                        headings={[
                            { title: "Provider image" },
                            { title: "Nickname" },

                            {
                                title: (
                                    <InlineStack align="center">
                                        {" "}
                                        Actions{" "}
                                    </InlineStack>
                                ),
                            },
                        ]}
                    >
                        {rows.map((provider, index) => (
                            <IndexTable.Row key={provider.id}>
                                <IndexTable.Cell>
                                    {provider.carrier_image}
                                </IndexTable.Cell>
                                <IndexTable.Cell>
                                    <Text as="span" variant="bodyMd">
                                        {provider.nickname}
                                    </Text>
                                </IndexTable.Cell>
                                <IndexTable.Cell>
                                    <Text as="span" alignment="end" numeric>
                                        {provider.actions}
                                    </Text>
                                </IndexTable.Cell>
                            </IndexTable.Row>
                        ))}
                    </IndexTable>
                )}
            </Card>
            {/* ------------------------------------------------------------------------ */}
            <div className="mb-5"></div>
            <BlockStack gap={200}>
                <Text variant="headingMd" as="h6">
                    All Providers
                </Text>

                <Card>
                    <div style={{ margin: "10px" }}>
                        <TextField
                            placeholder="Search providers"
                            type="search"
                            disabled={!providers.length}
                            value={search}
                            onChange={(value) => {
                                setSearch(value);
                                dispatch({
                                    type: "FILTER_PROVIDERS",
                                    payload: value,
                                });
                            }}
                            clearButton
                            onClearButtonClick={() => {
                                setSearch("");
                                dispatch({
                                    type: "FILTER_PROVIDERS",
                                    payload: "",
                                });
                            }}
                        />
                    </div>

                    <IndexTable
                        resourceName={resourceName}
                        selectable={false}
                        itemCount={selectedProviders.length}
                        selectedItemsCount={
                            allResourcesSelected
                                ? "All"
                                : selectedResources.length
                        }
                        onSelectionChange={handleSelectionChange}
                        headings={[
                            { title: "Provider image" },
                            { title: "Provider name" },
                            { title: "Actions" },
                        ]}
                    >
                        {rowMarkup}
                    </IndexTable>
                </Card>
            </BlockStack>
            <div className="mb-5"></div>
            {(component !== null || loaderId === "edit") &&
                modal.open &&
                modal.type === "PROVIDER_MODAL" &&
                (component !== null ? (
                    component
                ) : (
                    <div className="provider_modal">
                        <Spinner />
                    </div>
                ))}
            {quoteComponent !== null &&
                modal.open &&
                modal.type === "QUOTE_MODAL" &&
                carrierDetails?.slug != null &&
                (quoteComponent !== null ? (
                    <RendorProvider
                        id={carrierDetails?.id}
                        slug={carrierDetails?.slug}
                        action={carrierDetails?.action}
                    />
                ) : (
                    <div className="quote_modal">
                        <Spinner />
                    </div>
                ))}
        </Page>
    );
}

export default Providers;
