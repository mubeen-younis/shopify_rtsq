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
    LegacyStack,
    TextField,
    Thumbnail,
    LegacyCard,
    Text,
} from "@shopify/polaris";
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
import { useAppBridge } from "@shopify/app-bridge-react";
import { Modal as AppBridgeModal } from "@shopify/app-bridge-react";

function Providers() {
    const [manageProviderActive, setManageProviderActive] = useState(false);
    const [taggedWith, setTaggedWith] = useState(null),
        [queryValue, setQueryValue] = useState(null),
        [search, setSearch] = useState(""),
        [component, setComponent] = useState(0),
        [loaderId, setLoaderId] = useState();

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

    return (
        <Page
            title="Providers"
            primaryAction={{
                content: "Add provider",
                //onAction: toggleManageProviderActive,
                onAction: () => shopify.modal.show("modal1"),
            }}
        >
            <LegacyCard>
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
                                        style={{ width: "120px" }}
                                        alt={provider.name}
                                        src={`images/${provider.image}`}
                                    />
                                ),
                                action: [
                                    <span
                                        style={{
                                            marginRight:
                                                provider.status === 1
                                                    ? "-14px"
                                                    : "auto",
                                        }}
                                    >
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
                                            Edit
                                        </Button>
                                    </span>,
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
                                                        provider.status === 0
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
                            const { action, carrier_image, nickname } = item;

                            return (
                                <div
                                    className={"provider-list"}
                                    key={Math.random() * 99999 + nickname}
                                >
                                    <ResourceList.Item
                                        media={carrier_image}
                                        id={Math.random() * 99999 + nickname}
                                        key={Math.random() * 99999 + nickname}
                                    >
                                        <div
                                            className={"row align-items-center"}
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                            }}
                                        >
                                            <div style={{ marginLeft: "3rem" }}>
                                                <Text
                                                    as="span"
                                                    fontWeight="semibold"
                                                >
                                                    {nickname}
                                                </Text>
                                            </div>

                                            <LegacyStack alignment="center">
                                                {action}
                                            </LegacyStack>
                                        </div>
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

                <AppBridgeModal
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
                >
                    <Modal.Section>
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
                                            <Text
                                                as="span"
                                                fontWeight="semibold"
                                            >
                                                {provider.name}
                                            </Text>
                                        ),
                                        nickname: (
                                            <span>{provider.nickname}</span>
                                        ),
                                        carrier_desc: (
                                            <div>{provider.description}</div>
                                        ),
                                        action: (
                                            <Button
                                                fullWidth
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
                                            key={
                                                Math.random() * 99999 + nickname
                                            }
                                        >
                                            <ResourceList.Item
                                                media={carrier_image}
                                                id={
                                                    Math.random() * 99999 +
                                                    nickname
                                                }
                                                key={
                                                    Math.random() * 99999 +
                                                    nickname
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
                    </Modal.Section>
                </AppBridgeModal>
                {(component !== null || loaderId === "edit") &&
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
                            onClose={() =>
                                dispatch(toggleModalDisplay(false, ""))
                            }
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
                    )}
            </LegacyCard>
        </Page>
    );
}

export default memo(Providers);
