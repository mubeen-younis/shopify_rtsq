import React, { useCallback, useEffect, useRef, useState } from "react";
import { createApp } from "@shopify/app-bridge";
import { Redirect } from "@shopify/app-bridge/actions";
import {
    Button,
    Form,
    FormLayout,
    Frame,
    Page,
    Spinner,
    Toast,
    Card,
    InlineStack,
} from "@shopify/polaris";
import axios from "axios";
// Removed: import qs from "query-string";
import ProductVariant from "../../components/Product Settings/ProductVariant";
import AppBridgeSaveBarComponent from "../../utils/AppBridgeSaveBarComponent";
import lodash from "lodash";

const ProductSettings = () => {
    const [dropships, setDropships] = useState(null);
    const [productVariants, setProductVariants] = useState([]);
    const initalProductSettingsRef = useRef(null);
    const [openSaveBarCompLoaded, setopenSaveBarCompLoaded] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(false);
    const [productTitle, setProductTitle] = useState("");
    const [productImg, setProductImg] = useState("");
    const [isSbs, setIsSbs] = useState(null);
    const [isLtl, setIsLtl] = useState(false);
    const [isLtlProvEnabled, setIsLtlProvEnabled] = useState(false);

    // Disable button if current settingsState is equal to initialState
    const openSaveBar = lodash.isEqual(
        initalProductSettingsRef.current,
        productVariants
    );

    console.log(
        "initalProductSettingsRef.current",
        initalProductSettingsRef.current
    );

    console.log("productVariants", productVariants);

    // Helper function to parse query parameters using URLSearchParams
    const getQueryParams = () => {
        const searchParams = new URLSearchParams(window.location.search);
        return Object.fromEntries(searchParams.entries());
    };

    useEffect(() => {
        const params = getQueryParams();

        const fetchProductSettings = async () => {
            try {
                const { data } = await axios.get("/get_product_settings", {
                    params: {
                        product_id: params.id,
                        shop: params.shop,
                    },
                });

                if (!data?.error) {
                    setDropships(data?.data?.dropships);
                    setProductVariants((prevVariants) =>
                        data?.data?.variants.map((v) => {
                            // if (v.settings) {
                            // 	return {
                            // 		...JSON.parse(v.settings),
                            // 		...v,
                            // 	}
                            // }

                            return v;
                        })
                    );
                    initalProductSettingsRef.current = data?.data?.variants.map(
                        (v) => {
                            return v;
                        }
                    );
                    setopenSaveBarCompLoaded(true);

                    setProductTitle(data?.data?.title);
                    setProductImg(data?.data?.image);
                    setIsSbs(data?.data?.is_sbs_enabled);
                    setIsLtl(data?.data?.is_pallet_enabled);
                    setIsLtlProvEnabled(data?.data?.ltl_provider_enabled);
                }
            } catch (err) {
                console.error(err);
            }
        };

        fetchProductSettings();
    }, []);

    const onChangeVariant = useCallback((index, field, val) => {
        setProductVariants((productVariants) => {
            const variants = [
                ...productVariants.slice(0, index),
                {
                    ...productVariants[index],
                    [field]: val,
                },
                ...productVariants.slice(index + 1),
            ];

            return variants;
        });
    }, []);

    const copyShippingMethod = useCallback(() => {
        const first_variant = productVariants.slice(0, 1)[0];

        const variants_to_change_array = productVariants.slice(1).map((v) => ({
            ...v,
            quote_as_ltl: first_variant?.quote_as_ltl,
            quote_as_parcel: first_variant?.quote_as_parcel,
        }));

        setProductVariants([first_variant, ...variants_to_change_array]);

        setMessage("Method copied.");
        setTimeout(() => setMessage(null), 1500);
    }, [productVariants]);

    const copyShippingParams = useCallback(() => {
        const first_variant = productVariants.slice(0, 1)[0];
        const {
            freight_class,
            weight,
            length,
            width,
            height,
            dropship_enabled,
            dropship_location,
            hazardous_enabled,
            nmfc,
            insurance,
            markup,
            offset_days,
        } = first_variant;

        const variants_to_change_array = productVariants.slice(1).map((v) => ({
            ...v,
            freight_class,
            weight,
            length,
            width,
            height,
            dropship_enabled,
            dropship_location,
            hazardous_enabled,
            nmfc,
            insurance,
            markup,
            offset_days,
        }));

        setProductVariants([first_variant, ...variants_to_change_array]);

        setMessage("Parameters copied.");
        setTimeout(() => setMessage(null), 1500);
    }, [productVariants]);

    const showError = useCallback((msg) => {
        setMessage(msg);
        setError(true);

        setTimeout(() => {
            setMessage(null);
            setError(false);
        }, 3000);
    }, []);

    const onSubmit = useCallback(async () => {
        for (const pv of productVariants) {
            if (!pv?.quote_as_ltl && !pv?.quote_as_parcel) {
                showError(`Please select quote method.`);
                return;
            }

            if (!pv?.weight || !pv?.weight?.length) {
                showError(
                    `Weight field is required when quote method is selected in ${
                        pv?.name || pv?.variant_title
                    }.`
                );
                return;
            }

            if (
                pv.dropship_enabled &&
                (!pv.dropship_location || pv.dropship_location === null)
            ) {
                showError(`Please select dropship location.`);
                return;
            }

            if (pv.nmfc && !new RegExp("^[0-9-]{0,9}$").test(pv.nmfc)) {
                showError(
                    `Please enter valid NMFC code for ${
                        pv?.name || pv?.variant_title
                    }. NMFC can only contain numbers and dashes with a maximum length of 9 characters.`
                );
                return;
            }
        }

        try {
            const params = getQueryParams();
            const requestData = productVariants.map((pv) => ({
                name: pv.name?.length > 0 ? pv.name : productTitle,
                price: pv.price || "",
                markup: pv.markup || "",
                offset_days: pv.offset_days || "",
                quote_as_ltl: pv.quote_as_ltl ?? false,
                quote_as_parcel: pv.quote_as_parcel ?? false,
                freight_class: pv.freight_class || "",
                weight: pv.weight || "",
                length: pv.length || "",
                width: pv.width || "",
                height: pv.height || "",
                allow_vertically: pv.allow_vertically || 0,
                item_ship_as: pv.item_ship_as || 0,
                pallet_allow_vertically: pv.pallet_allow_vertically || 0,
                pallet_item_ship_as: pv.pallet_item_ship_as || 0,
                sku: pv.variant_sku || "",
                hazardous_enabled: pv.hazardous_enabled || false,
                dropship_enabled: pv.dropship_enabled || false,
                dropship_location: pv.dropship_location,
                nmfc: pv.nmfc || "",
                insurance: pv.insurance || false,
                variant_id: pv.variant_id || pv.shopify_variant_id,
            }));

            setMessage("loading");

            const { data } = await axios.post("/save_product_settings", {
                variants: requestData,
                store_url: params.shop,
                product_id: params.id,
            });

            if (!data?.error) {
                setopenSaveBarCompLoaded(false);
                setMessage(data?.message + " Redirecting to product page...");

                setTimeout(() => {
                    // Redirect.create(
                    //     createApp({
                    //         apiKey: `${process.env.MIX_REACT_APP_SHOPIFY_API_KEY}`,
                    //         host: params.host,
                    //         shopOrigin: params.shop,
                    //     })
                    // ).dispatch(Redirect.Action.ADMIN_SECTION, {
                    //     name: Redirect.ResourceType.Product,
                    //     resource: {
                    //         id: params.id,
                    //     },
                    // });
                    redirectToProductPage();
                }, 1500);
            } else {
                setMessage(null);
            }
        } catch (err) {
            console.error(err);
            setMessage(null);
        }
    }, [productTitle, productVariants, showError]);

    const redirectToProductPage = () => {
        const params = getQueryParams();
        Redirect.create(
            createApp({
                apiKey: `${process.env.MIX_REACT_APP_SHOPIFY_API_KEY}`,
                host: params.host,
                shopOrigin: params.shop,
            })
        ).dispatch(Redirect.Action.ADMIN_SECTION, {
            name: Redirect.ResourceType.Product,
            resource: {
                id: params.id,
            },
        });
    };

    return (
        <Frame>
            <AppBridgeSaveBarComponent
                handleSubmit={onSubmit}
                initialFormState={initalProductSettingsRef.current}
                setFormState={setProductVariants}
                id="prod-sett-save-bar"
                loading={message === "loading"}
                open={!openSaveBar && openSaveBarCompLoaded}
            />
            <Page
                backAction={{
                    content: "Product Settings",
                    onAction: () => {
                        redirectToProductPage();
                    },
                }}
                title={productTitle || ""}
            >
                <Form onSubmit={onSubmit}>
                    <>
                        {productVariants.length > 0 &&
                        dropships &&
                        isSbs !== null ? (
                            productVariants.map((pv, i) => (
                                <div className="mb-5" key={i}>
                                    <ProductVariant
                                        productSettings={pv}
                                        onChange={onChangeVariant}
                                        index={i}
                                        dropships={dropships}
                                        count={productVariants.length}
                                        copyShippingMethod={copyShippingMethod}
                                        copyShippingParams={copyShippingParams}
                                        title={productTitle}
                                        productImg={productImg}
                                        params={getQueryParams()}
                                        smallBox={isSbs}
                                        ltlPallet={isLtl}
                                        isLtlProvEnabled={isLtlProvEnabled}
                                    />
                                </div>
                            ))
                        ) : (
                            <Card>
                                <div style={{ textAlign: "center" }}>
                                    <Spinner size="large" />
                                </div>
                            </Card>
                        )}

                        {productVariants.length > 0 && dropships && (
                            <FormLayout.Group>
                                <InlineStack align="end">
                                    <div className="mb-5">
                                        <Button
                                            variant="primary"
                                            submit
                                            loading={message === "loading"}
                                        >
                                            Save
                                        </Button>
                                    </div>
                                </InlineStack>
                            </FormLayout.Group>
                        )}
                    </>
                </Form>

                {message !== null && message !== "loading" && (
                    <Toast content={message} error={error} />
                )}
            </Page>
        </Frame>
    );
};

export default ProductSettings;
