import { useCallback, useEffect, useState } from "react";
import {
    Page,
    Card,
    Spinner,
    LegacyStack,
    DisplayText,
    Button,
    Text,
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
                <LegacyStack vertical>
                    <LegacyStack.Item>
                        <p>
                            Box {box_index + 1} of {count}
                        </p>
                        <p>Number of item: {pi.items.length || ""}</p>
                        <p>{box_name || "Box" + (box_index + 1)}</p>
                        <p>
                            {d} x {w} x {h}
                        </p>
                        <img src={pi.image_complete} alt="Box Packging" />
                        <br />
                        <br />
                    </LegacyStack.Item>
                    <LegacyStack vertical>
                        <LegacyStack.Item>
                            <TextStyle variation="strong">Steps</TextStyle>
                        </LegacyStack.Item>

                        <LegacyStack>
                            {pi.items.map((item) => (
                                <LegacyStack.Item>
                                    <p>
                                        {item.d} x {item.w} x {item.h}
                                    </p>
                                    <img src={item.image_sbs} alt="Box Item" />
                                </LegacyStack.Item>
                            ))}
                        </LegacyStack>
                    </LegacyStack>
                    <br />
                    <br />
                </LegacyStack>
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
                    <TextStyle variation="strong">Packed Items</TextStyle>,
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
                    <LegacyStack>
                        {pd.unpacked.map((ui) => (
                            <LegacyStack.Item>
                                <p>
                                    {ui.bin_data.d} x {ui.bin_data.w} x{" "}
                                    {ui.bin_data.h}
                                </p>
                                <img
                                    src={ui.image_complete}
                                    alt="Box Packging"
                                />
                            </LegacyStack.Item>
                        ))}
                        <br />
                        <br />
                    </LegacyStack>
                );

                markup.push(
                    <TextStyle variation="strong">
                        These items were quoted as shipping as their own
                        package.
                    </TextStyle>,
                    <br />,
                    <br />,
                    unpackedMarkup,
                    <br />,
                    <br />
                );
            }

            if (pd.weight_based) {
                let weightBasedMarkup = (
                    <LegacyStack>
                        {pd.weight_based.map((ui) => (
                            <LegacyStack.Item>
                                <p>{ui.bin_data.weight}</p>
                                <img
                                    src={ui.image_complete}
                                    alt="Box Packging"
                                />
                            </LegacyStack.Item>
                        ))}
                        <br />
                        <br />
                    </LegacyStack>
                );

                markup.push(
                    <TextStyle variation="strong">
                        These items were quoted as weight based.
                    </TextStyle>,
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
                <LegacyStack vertical>
                    <LegacyStack.Item>
                        <p>
                            Pallet {box_index + 1} of {count}
                        </p>
                        <p>Number of item: {pi.items.length || ""}</p>
                        <p>{box_name || "Box" + (box_index + 1)}</p>
                        <p>
                            {d} x {w} x {h}
                        </p>
                        <img src={pi.image_complete} alt="Box Packging" />
                        <br />
                        <br />
                    </LegacyStack.Item>
                    <LegacyStack vertical>
                        <LegacyStack.Item>
                            <TextStyle variation="strong">Steps</TextStyle>
                        </LegacyStack.Item>

                        <LegacyStack>
                            {pi.items.map((item) => (
                                <LegacyStack.Item>
                                    <p>
                                        {item.d} x {item.w} x {item.h}
                                    </p>
                                    <img src={item.image_sbs} alt="Box Item" />
                                </LegacyStack.Item>
                            ))}
                        </LegacyStack>
                    </LegacyStack>
                    <br />
                    <br />
                </LegacyStack>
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
                    <TextStyle variation="strong">Packed Items</TextStyle>,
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
                    <LegacyStack>
                        {pd.unpacked.map((ui) => (
                            <LegacyStack.Item>
                                <p>
                                    {ui.pallet_data.d} x {ui.pallet_data.w} x{" "}
                                    {ui.pallet_data.h}
                                </p>
                                <img
                                    src={ui.image_complete}
                                    alt="Box Packging"
                                />
                            </LegacyStack.Item>
                        ))}
                        <br />
                        <br />
                    </LegacyStack>
                );

                markup.push(
                    <TextStyle variation="strong">
                        This item ships as its own handling unit.
                    </TextStyle>,
                    <br />,
                    <br />,
                    unpackedMarkup,
                    <br />,
                    <br />
                );
            }

            if (pd.weight_based) {
                let weightBasedMarkup = (
                    <LegacyStack>
                        {pd.weight_based.map((ui) => (
                            <LegacyStack.Item>
                                <p>{ui.pallet_data.weight}</p>
                                <img
                                    src={ui.image_complete}
                                    alt="Box Packging"
                                />
                            </LegacyStack.Item>
                        ))}
                        <br />
                        <br />
                    </LegacyStack>
                );

                markup.push(
                    <TextStyle variation="strong">
                        These items were quoted as weight based.
                    </TextStyle>,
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
            breadcrumbs={[
                {
                    content: "Orders",
                    onAction: () => redirectBack(),
                },
            ]}
            title={"Order " + state.order_name}
            primaryAction={{
                content: "Print",
                onClick: printPage,
            }}
        >
            {state?.packaging_data.length !== 0 && (
                <Card itle="Sbs Packaging" sectioned>
                    <Card.Section>{boxPackagingMarkup()}</Card.Section>
                </Card>
            )}
            {state?.pallet_packaging_data.length !== 0 && (
                <Card title="Pallet Packaging" sectioned>
                    <Card.Section>{palletPackagingMarkup()}</Card.Section>
                </Card>
            )}
        </Page>
    ) : (
        <Page>
            <Card>
                <Card.Section>
                    {error.status && error.text.length ? (
                        <Text variant="headingXl" as="p">
                            {error.text}
                        </Text>
                    ) : (
                        <div style={{ textAlign: "center" }}>
                            <Spinner size="large" />
                        </div>
                    )}
                </Card.Section>
            </Card>
        </Page>
    );
};

export default BoxPackaging;
