import { useCallback, useEffect, useState } from "react";
import {
    Page,
    Spinner,
    Text,
    Card,
    BlockStack,
    InlineStack,
} from "@shopify/polaris";
import qs from "query-string";
import axios from "axios";
import { createApp } from "@shopify/app-bridge";
import { Redirect } from "@shopify/app-bridge/actions";

const BoxPackaging = () => {
    const [state, setState] = useState();
    const [error, setError] = useState({
        status: false,
        text: "",
    });
    const params = qs.parse(window.location.search);
    useEffect(() => {
        const getBoxPackaging = async () => {
            const { data } = await axios.get("get_order_packaging_details", {
                params: {
                    order_id: params.id,
                    store_url: params.shop,
                },
            });

            !data.error
                ? setState(data.data)
                : setError({
                      status: true,
                      text: data.message,
                  });
        };

        getBoxPackaging();
    }, []);

    const packedMarkup = useCallback(
        (pi, count = 0, box_name = "", box_index) => {
            const { w, d, h } = pi.bin_data;
            box_name = pi.box_name;
            let boxTypeMarkup = (
                <BlockStack gap={400}>
                    <BlockStack gap={400}>
                        <BlockStack gap={200}>
                            <p>
                                <b>
                                    Box {box_index + 1} of {count}
                                </b>
                            </p>
                            <p>
                                <b>Number of item: {pi.items.length || ""}</b>
                            </p>
                            <p>{box_name || "Box" + (box_index + 1)}</p>
                            <p>
                                {d} x {w} x {h}
                            </p>
                        </BlockStack>
                        <BlockStack>
                            <img
                                style={{ width: "90px", height: "70px" }}
                                src={pi.image_complete}
                                alt="Box Packging"
                            />
                        </BlockStack>
                        <br />
                        <br />
                    </BlockStack>
                    <BlockStack gap={400}>
                        <InlineStack>
                            <Text as="span" fontWeight="semibold">
                                Steps
                            </Text>
                        </InlineStack>

                        <InlineStack>
                            {pi.items.map((item) => (
                                <BlockStack gap={400}>
                                    <img
                                        style={{ marginRight: "20px" }}
                                        src={item.image_sbs}
                                        alt="Box Item"
                                    />
                                    <p>
                                        {item.d} x {item.w} x {item.h}
                                    </p>
                                </BlockStack>
                            ))}
                        </InlineStack>
                    </BlockStack>
                    <br />
                    <br />
                </BlockStack>
            );

            return boxTypeMarkup;
        },
        []
    );

    const boxPackagingMarkup = useCallback(() => {
        const markup = [];

        for (const pd of state.packaging_data) {
            if (pd.packed) {
                markup.push(
                    <Text as="span" fontWeight="semibold">
                        Packed Items
                    </Text>,
                    <br />,
                    <br />
                );

                const boxesCount = pd.packed.length;

                pd.packed.forEach((pi, i) =>
                    markup.push(packedMarkup(pi, boxesCount, pd.box_name, i))
                );
            }

            if (pd.unpacked) {
                let unpackedMarkup = (
                    <InlineStack gap={400}>
                        {pd.unpacked.map((ui) => (
                            <BlockStack gap={400}>
                                <p>
                                    {ui.bin_data.d} x {ui.bin_data.w} x{" "}
                                    {ui.bin_data.h}
                                </p>
                                <img
                                    style={{ width: "90px", height: "70px" }}
                                    src={ui.image_complete}
                                    alt="Box Packging"
                                />
                            </BlockStack>
                        ))}
                        <br />
                        <br />
                    </InlineStack>
                );

                markup.push(
                    <Text as="span" fontWeight="semibold">
                        These items were quoted as shipping as their own
                        package.
                    </Text>,
                    <br />,
                    <br />,
                    unpackedMarkup,
                    <br />,
                    <br />
                );
            }

            if (pd.weight_based) {
                let weightBasedMarkup = (
                    <InlineStack gap={400}>
                        {pd.weight_based.map((ui) => (
                            <BlockStack gap={400}>
                                <p>{ui.bin_data.weight}</p>
                                <img
                                    style={{ width: "90px", height: "70px" }}
                                    src={ui?.image_complete}
                                    alt="Box Packging"
                                />
                            </BlockStack>
                        ))}
                        <br />
                        <br />
                    </InlineStack>
                );

                markup.push(
                    <Text as="span" fontWeight="semibold">
                        These items were quoted as weight based.
                    </Text>,
                    <br />,
                    <br />,
                    weightBasedMarkup,
                    <br />,
                    <br />
                );
            }
        }

        return markup;
    }, [packedMarkup, state?.packaging_data]);

    const palletPackedMarkup = useCallback(
        (pi, count = 0, box_name = "", box_index) => {
            const { w, d, h } = pi.pallet_data;
            box_name = pi.box_name;
            let boxTypeMarkup = (
                <BlockStack gap={400}>
                    <BlockStack gap={400}>
                        <BlockStack gap={200}>
                            <p>
                                <b>
                                    Pallet {box_index + 1} of {count}
                                </b>
                            </p>
                            <p>
                                <b>Number of item: {pi.items.length || ""}</b>
                            </p>
                            <p>{box_name || "Pallet" + (box_index + 1)}</p>
                            <p>
                                {d} x {w} x {h}
                            </p>
                        </BlockStack>
                        <BlockStack>
                            <img
                                style={{ width: "90px", height: "70px" }}
                                src={pi.image_complete}
                                alt="Box Packging"
                            />
                        </BlockStack>
                        <br />
                        <br />
                    </BlockStack>
                    <BlockStack gap={400}>
                        <InlineStack>
                            <Text as="span" fontWeight="semibold">
                                Steps
                            </Text>
                        </InlineStack>

                        <InlineStack>
                            {pi.items.map((item) => (
                                <BlockStack gap={400}>
                                    <img
                                        style={{ marginRight: "20px" }}
                                        src={item.image_sbs}
                                        alt="Box Item"
                                    />
                                    <p>
                                        {item.d} x {item.w} x {item.h}
                                    </p>
                                </BlockStack>
                            ))}
                        </InlineStack>
                    </BlockStack>
                    <br />
                    <br />
                </BlockStack>
            );

            return boxTypeMarkup;
        },
        []
    );
    const palletPackagingMarkup = useCallback(() => {
        const markup = [];

        for (const pd of state.pallet_packaging_data) {
            if (pd.packed) {
                markup.push(
                    <Text as="span" fontWeight="semibold">
                        Packed Items
                    </Text>,
                    <br />,
                    <br />
                );

                const boxesCount = pd.packed.length;

                pd.packed.forEach((pi, i) =>
                    markup.push(
                        palletPackedMarkup(pi, boxesCount, pd.box_name, i)
                    )
                );
            }

            if (pd.unpacked) {
                let unpackedMarkup = (
                    <InlineStack gap={400}>
                        {pd.unpacked.map((ui) => (
                            <BlockStack gap={400}>
                                <p>
                                    {ui.pallet_data.d} x {ui.pallet_data.w} x{" "}
                                    {ui.pallet_data.h}
                                </p>
                                <img
                                    style={{ width: "90px", height: "70px" }}
                                    src={ui.image_complete}
                                    alt="Box Packging"
                                />
                            </BlockStack>
                        ))}
                        <br />
                        <br />
                    </InlineStack>
                );

                markup.push(
                    <Text as="span" fontWeight="semibold">
                        This item ships as its own handling unit.
                    </Text>,
                    <br />,
                    <br />,
                    unpackedMarkup,
                    <br />,
                    <br />
                );
            }

            if (pd.weight_based) {
                let weightBasedMarkup = (
                    <InlineStack gap={400}>
                        {pd.weight_based.map((ui) => (
                            <BlockStack gap={400}>
                                <p>{ui.pallet_data.weight}</p>
                                <img
                                    style={{ width: "90px", height: "70px" }}
                                    src={ui.image_complete}
                                    alt="Box Packging"
                                />
                            </BlockStack>
                        ))}
                        <br />
                        <br />
                    </InlineStack>
                );

                markup.push(
                    <Text as="span" fontWeight="semibold">
                        These items were quoted as weight based.
                    </Text>,
                    <br />,
                    <br />,
                    weightBasedMarkup,
                    <br />,
                    <br />
                );
            }
        }

        return markup;
    }, [palletPackedMarkup, state?.pallet_packaging_data]);

    const redirectBack = () => {
        Redirect.create(
            createApp({
                apiKey: `${process.env.MIX_REACT_APP_SHOPIFY_API_KEY}`,
                host: params.host,
                shopOrigin: params.shop,
            })
        ).dispatch(Redirect.Action.ADMIN_SECTION, {
            name: Redirect.ResourceType.Order,
            resource: {
                id: params.id,
            },
        });
    };

    const printPage = () => {
        window.print();
    };

    return state ? (
        <Page
            // breadcrumbs={[
            //     {
            //         content: "Orders",
            //         onAction: () => redirectBack(),
            //     },
            // ]}
            backAction={{
                content: "Order",
                onAction: () => {
                    redirectBack();
                },
            }}
            title={"Order " + state.order_name}
            primaryAction={{
                content: "Print",
                onClick: printPage,
            }}
        >
            {state?.packaging_data.length !== 0 && (
                <Card itle="Sbs Packaging" sectioned>
                    <Card>{boxPackagingMarkup()}</Card>
                </Card>
            )}
            {state?.pallet_packaging_data.length !== 0 && (
                <Card title="Pallet Packaging" sectioned>
                    <Card>{palletPackagingMarkup()}</Card>
                </Card>
            )}
        </Page>
    ) : (
        <Page>
            <Card>
                {error.status && error.text.length ? (
                    <Text variant="headingXl" as="p">
                        {error.text}
                    </Text>
                ) : (
                    <div style={{ textAlign: "center" }}>
                        <Spinner size="large" />
                    </div>
                )}
            </Card>
        </Page>
    );
};

export default BoxPackaging;
