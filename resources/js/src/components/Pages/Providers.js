import { memo, useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Button,
    Filters,
    Loading,
    Modal,
    Page,
    ResourceList,
    Spinner,
    EmptyState,
    InlineStack,
    TextField,
    Thumbnail,
    Card,
    Text,
    BlockStack,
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
import PageSkeleton from "../../components/PageSkeleton";
import { disambiguateLabel, isEmpty } from "./../../utils/helper";
import ModalWrapper from "./../../utils/ModalComponent";
import axios from "../../index";
import { providerComponent } from "./../../utils/ProviderComponent";
import { providerQuoteSettingsComponents } from "./../../utils/ProviderQuoteSettingsComponent";
import { useAppBridge } from "@shopify/app-bridge-react";
import { Modal as AppBridgeModal } from "@shopify/app-bridge-react";
import "../../Constants/constants";
import QuoteSettings from "../QuoteSettings";
import Carriers from "../Carriers";
import RendorProvider from "../RendorProvider";

function Providers() {
    const [manageProviderActive, setManageProviderActive] = useState(false);
    const [taggedWith, setTaggedWith] = useState(null),
        [queryValue, setQueryValue] = useState(null),
        [search, setSearch] = useState(""),
        [component, setComponent] = useState(0),
        [quoteComponent, setQuoteComponent] = useState(""),
        [loaderId, setLoaderId] = useState(""),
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
                    shopify.modal.hide("modal1");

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

    const loadQuoteComponent = async (id, slug, action) => {
        // if (action === "quote") {
        //     setQuoteComponent(<QuoteSettings id={id} slug={slug} />);
        // } else if (action === "carrier") {
        //     setQuoteComponent(<Carriers slug={slug} id={id} />);
        // }

        // setQuoteComponent(
        //     <RendorProvider id={id} slug={slug} action={action} />
        // );
        setQuoteComponent(slug);
    };
    const handleQueryValueChange = useCallback(
        (value) => setQueryValue(value),
        []
    );

    const handleTaggedWithRemove = useCallback(() => setTaggedWith(null), []);
    const handleQueryValueRemove = useCallback(() => {
        setQueryValue(null);
        dispatch({
            type: "FILTER_INSTALLED_PROVIDERS",
            payload: "",
        });
    }, [dispatch]);

    const handleClearAll = useCallback(() => {
        handleTaggedWithRemove();
        handleQueryValueRemove();
    }, [handleQueryValueRemove, handleTaggedWithRemove]);

    const filters = [];

    const appliedFilters = !isEmpty(taggedWith)
        ? [
              {
                  key: "taggedWith",
                  label: disambiguateLabel("taggedWith", taggedWith),
                  onRemove: handleTaggedWithRemove,
              },
          ]
        : [];

    const selectedInstalledProviders =
        filteredInstalledProviders ?? installedProviders;
    const selectedProviders = filteredProviders ?? providers;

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

    return (
        <Page
            title="Providers"

            // primaryAction={{
            //     content: "Add provider",
            //     //onAction: toggleManageProviderActive,
            //     onAction: () => shopify.modal.show("modal1"),
            // }}
        >
            <BlockStack gap={200}>
                <Text variant="headingMd" as="h6">
                    Enabled Providers
                </Text>

                <Card>
                    {/* Topp */}

                    {installedProviders ? (
                        <ResourceList
                            resourceName={{
                                singular: "provider",
                                plural: "providers",
                            }}
                            filterControl={
                                <Filters
                                    disabled={!installedProviders.length}
                                    queryPlaceholder="Filter by nickname"
                                    queryValue={queryValue}
                                    filters={filters}
                                    appliedFilters={appliedFilters}
                                    onQueryChange={(value) => {
                                        handleQueryValueChange(value);
                                        dispatch({
                                            type: "FILTER_INSTALLED_PROVIDERS",
                                            payload: value,
                                        });
                                    }}
                                    onQueryClear={handleQueryValueRemove}
                                    onClearAll={handleClearAll}
                                ></Filters>
                            }
                            items={
                                selectedInstalledProviders &&
                                /* &&
							[
								...selectedInstalledProviders.filter(
									sp => sp.status === 1
								),
								...selectedInstalledProviders.filter(
									sp => sp.status === 0
								),
							] */
                                selectedInstalledProviders.map((provider) => ({
                                    nickname: <span>{provider.nickname}</span>,
                                    provider: { provider },
                                    carrier_image: (
                                        <img
                                            style={{ width: "90px" }}
                                            alt={provider.name}
                                            src={`images/${provider.image}`}
                                        />
                                    ),
                                    action: [
                                        <InlineStack gap="400">
                                            {carrierSlugsValues.includes(
                                                provider.slug
                                            ) && (
                                                <div className="setting_btn">
                                                    <Button
                                                        variant="plain"
                                                        size="large"
                                                        primary
                                                        onClick={() => {
                                                            setLoaderId(
                                                                provider.slug
                                                            );
                                                            dispatch(
                                                                toggleModalDisplay(
                                                                    true,
                                                                    "QUOTE_MODAL"
                                                                )
                                                            );
                                                            setCarrierDetails(
                                                                (
                                                                    prevState
                                                                ) => ({
                                                                    ...prevState,
                                                                    id: provider.uuid,
                                                                    slug: provider.slug,
                                                                    action: "carrier",
                                                                })
                                                            );
                                                            loadQuoteComponent(
                                                                provider.uuid,
                                                                provider.slug,
                                                                "carrier"
                                                            );
                                                            // dispatch({
                                                            //     type: "SET_PROVIDER_ROUTE",
                                                            //     payload: {
                                                            //         route: provider.route,
                                                            //         id: provider.id,
                                                            //     },
                                                            // });
                                                            // dispatch({
                                                            //     type: "GET_PROVIDER_CONNECTION_SETTINGS",
                                                            //     payload: {},
                                                            // });
                                                        }}
                                                        loading={
                                                            quoteComponent ===
                                                                null &&
                                                            loaderId ===
                                                                provider.slug &&
                                                            alertMessageType ===
                                                                "loading"
                                                        }
                                                    >
                                                        Carriers
                                                    </Button>
                                                </div>
                                            )}
                                            <div className="setting_btn">
                                                <Button
                                                    variant="plain"
                                                    size="large"
                                                    primary
                                                    onClick={() => {
                                                        // setLoaderId(
                                                        //     provider.slug
                                                        // );

                                                        setQuoteComponent(null);
                                                        dispatch(
                                                            toggleModalDisplay(
                                                                false,
                                                                ""
                                                            )
                                                        );
                                                        setCarrierDetails(
                                                            (prevState) => ({
                                                                ...prevState,
                                                                id: provider.uuid,
                                                                slug: provider.slug,
                                                                action: "quote",
                                                            })
                                                        );
                                                        loadQuoteComponent(
                                                            provider.uuid,
                                                            provider.slug,
                                                            "quote"
                                                        );

                                                        dispatch(
                                                            toggleModalDisplay(
                                                                true,
                                                                "QUOTE_MODAL"
                                                            )
                                                        );
                                                        // dispatch({
                                                        //     type: "SET_PROVIDER_ROUTE",
                                                        //     payload: {
                                                        //         route: provider.route,
                                                        //         id: provider.id,
                                                        //     },
                                                        // });
                                                        // dispatch({
                                                        //     type: "GET_PROVIDER_CONNECTION_SETTINGS",
                                                        //     payload: {},
                                                        // });
                                                        // setSearch("");
                                                    }}
                                                    loading={
                                                        quoteComponent ===
                                                            null &&
                                                        loaderId ===
                                                            provider.slug &&
                                                        alertMessageType ===
                                                            "loading"
                                                    }
                                                >
                                                    Quote Settings
                                                </Button>
                                            </div>
                                            <div className="setting_btn">
                                                <Button
                                                    variant="plain"
                                                    size="slim"
                                                    key={provider.nickname}
                                                    onClick={() => {
                                                        setLoaderId("edit");
                                                        loadComponent(
                                                            provider.slug,
                                                            "edit"
                                                        );

                                                        dispatch(
                                                            getProviderConnectionSettings(
                                                                provider.uuid
                                                            )
                                                        );
                                                        dispatch({
                                                            type: "SET_PROVIDER_ROUTE",
                                                            payload: {
                                                                route: provider.route,
                                                                id: provider.id,
                                                                installed_provider_id:
                                                                    provider.uuid,
                                                            },
                                                        });
                                                        dispatch(
                                                            toggleModalDisplay(
                                                                true,
                                                                "PROVIDER_MODAL"
                                                            )
                                                        );
                                                    }}
                                                >
                                                    Connection Settings
                                                </Button>
                                            </div>
                                        </InlineStack>,

                                        <span style={{ margin: "0 20px" }}>
                                            <Button
                                                variant="primary"
                                                tone={
                                                    provider.status === 1
                                                        ? "critical"
                                                        : "success"
                                                }
                                                key={provider.uuid}
                                                id={provider.uuid}
                                                size="slim"
                                                onClick={() => {
                                                    setLoaderId(provider.uuid);

                                                    dispatch(
                                                        updateInstalledProviderStatus(
                                                            provider.uuid,
                                                            provider.status ===
                                                                0
                                                                ? 1
                                                                : 0,
                                                            shopOrigin
                                                        )
                                                    );
                                                }}
                                                loading={
                                                    alertMessageType ===
                                                        "loading" &&
                                                    loaderId === provider.uuid
                                                }
                                            >
                                                {provider.status === 1
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </Button>
                                        </span>,
                                    ],
                                }))
                            }
                            renderItem={(item) => {
                                const { action, carrier_image, nickname } =
                                    item;

                                return (
                                    <div
                                        className={"provider-list"}
                                        key={Math.random() * 99999 + nickname}
                                    >
                                        <ResourceList.Item
                                            // media={carrier_image}

                                            id={
                                                Math.random() * 99999 + nickname
                                            }
                                            key={
                                                Math.random() * 99999 + nickname
                                            }
                                        >
                                            {/* <div
                                                className={
                                                    "row align-items-center"
                                                }
                                                style={{
                                                   height:"300px"
                                                }}
                                            > */}
                                            <InlineStack
                                                align="space-between"
                                                blockAlign="center"
                                            >
                                                <InlineStack
                                                    gap={400}
                                                    blockAlign="center"
                                                >
                                                    {/* <div style={{height:"150px"}}> */}
                                                    {carrier_image}

                                                    {/* <div
                                                    style={{
                                                        marginLeft: "3rem",
                                                    }}
                                                > */}
                                                    <div className="nick_name">
                                                        <Text
                                                            as="span"
                                                            fontWeight="semibold"
                                                        >
                                                            {nickname}
                                                        </Text>
                                                    </div>
                                                </InlineStack>

                                                <InlineStack
                                                    align="space-between"
                                                    // inlineAlign="stretch"
                                                    blockAlign="end"
                                                >
                                                    {action}
                                                </InlineStack>
                                            </InlineStack>
                                            {/* </div> */}
                                        </ResourceList.Item>
                                    </div>
                                );
                            }}
                        />
                    ) : (
                        <PageSkeleton>
                            <Loading />
                        </PageSkeleton>
                    )}
                </Card>
            </BlockStack>

            <div className="mb-5"></div>

            <BlockStack gap={200}>
                <Text variant="headingMd" as="h6">
                    Available Providers
                </Text>

                <Card>
                    {/* Bottom */}

                    {/* <AppBridgeModal
                id="modal1"

                // open={manageProviderActive}
                // onClose={toggleManageProviderActive}
                // title="Manage Providers"
                // secondaryActions={[
                //     {
                //         content: "Cancel",
                //         onAction: toggleManageProviderActive,
                //     },
                // ]}
                // large={false}
            > */}
                    {/* <Modal.Section> */}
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

                    {selectedProviders && selectedProviders.length > 0 ? (
                        <ResourceList
                            items={
                                selectedProviders &&
                                selectedProviders.map((provider) => ({
                                    carrier_image: (
                                        <Thumbnail
                                            source={`/images/${provider.image}`}
                                            alt={provider.name}
                                        />
                                    ),
                                    name: (
                                        <Text as="span" fontWeight="semibold">
                                            {provider.name}
                                        </Text>
                                    ),
                                    nickname: <span>{provider.nickname}</span>,
                                    carrier_desc: (
                                        <div>{provider.description}</div>
                                    ),
                                    action: (
                                        <div
                                            className="enable_provider_btn"
                                            style={{ marginLeft: "74%" }}
                                        >
                                            <Button
                                                variant="plain"
                                                size="large"
                                                primary
                                                onClick={() => {
                                                    setLoaderId(provider.slug);
                                                    dispatch(
                                                        toggleModalDisplay(
                                                            true,
                                                            "PROVIDER_MODAL"
                                                        )
                                                    );
                                                    loadComponent(
                                                        provider.slug,
                                                        "add"
                                                    );
                                                    dispatch({
                                                        type: "SET_PROVIDER_ROUTE",
                                                        payload: {
                                                            route: provider.route,
                                                            id: provider.id,
                                                        },
                                                    });
                                                    dispatch({
                                                        type: "GET_PROVIDER_CONNECTION_SETTINGS",
                                                        payload: {},
                                                    });
                                                    // setSearch("");
                                                }}
                                                loading={
                                                    component === null &&
                                                    loaderId ===
                                                        provider.slug &&
                                                    alertMessageType ===
                                                        "loading"
                                                }
                                            >
                                                Add account
                                            </Button>
                                        </div>
                                    ),
                                }))
                            }
                            renderItem={(item) => {
                                const {
                                    action,
                                    name,
                                    carrier_image,
                                    nickname,
                                } = item;

                                return (
                                    <div
                                        className={"provider-list"}
                                        key={Math.random() * 99999 + nickname}
                                    >
                                        <ResourceList.Item
                                            media={carrier_image}
                                            id={
                                                Math.random() * 99999 + nickname
                                            }
                                            key={
                                                Math.random() * 99999 + nickname
                                            }
                                        >
                                            <div
                                                className={
                                                    "row align-items-center mt-3"
                                                }
                                            >
                                                <div
                                                    className={
                                                        "col-xl-7 col-lg-7 col-md-7 col-xs-12 col-sm-7 text-left"
                                                    }
                                                >
                                                    {name}
                                                    {/* {carrier_desc} */}
                                                </div>
                                                <div
                                                    className={
                                                        "col-xl-5 col-lg-5 col-md-5 col-xs-12 col-sm-5"
                                                    }
                                                >
                                                    {action}
                                                </div>
                                            </div>
                                        </ResourceList.Item>
                                    </div>
                                );
                            }}
                        />
                    ) : selectedProviders?.length === 0 ? (
                        <EmptyState heading="No providers found">
                            <p>Try changing the search term</p>
                        </EmptyState>
                    ) : (
                        <div style={{ textAlign: "center" }}>
                            <Spinner size="large" />
                        </div>
                    )}
                    {/* </Modal.Section> */}
                    {/* </AppBridgeModal> */}
                </Card>
            </BlockStack>

            <div className="mb-5"></div>

            {/* {(component !== null || loaderId === "edit") &&
                modal.open &&
                modal.type === "PROVIDER_MODAL" && (
                    <ModalWrapper
                        title="Connect Provider"
                        secondaryActions={[
                            {
                                content: "Back",
                                onAction: () =>
                                    dispatch(toggleModalDisplay(false, "")),
                            },
                        ]}
                        large={true}
                        type="PROVIDER_MODAL"
                        onClose={() => dispatch(toggleModalDisplay(false, ""))}
                    >
                        <Modal.Section>
                            {component !== null ? (
                                component
                            ) : (
                                <div style={{ textAlign: "center" }}>
                                    <Spinner />
                                </div>
                            )}
                        </Modal.Section>
                    </ModalWrapper>
                )} */}

            {(component !== null || loaderId === "edit") &&
                modal.open &&
                modal.type === "PROVIDER_MODAL" &&
                (component !== null ? (
                    component
                ) : (
                    <div style={{ textAlign: "center" }}>
                        <Spinner />
                    </div>
                ))}

            {quoteComponent !== null &&
                modal.open &&
                modal.type === "QUOTE_MODAL" &&
                carrierDetails?.slug != null &&
                (quoteComponent !== null ? (
                    // quoteComponent // Render the quote settings or carriers component
                    <RendorProvider
                        id={carrierDetails?.id}
                        slug={carrierDetails?.slug}
                        action={carrierDetails?.action}
                    />
                ) : (
                    <div style={{ textAlign: "center" }}>
                        <Spinner />
                    </div>
                ))}
        </Page>
    );
}

export default memo(Providers);
