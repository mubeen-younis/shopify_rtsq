import { useDispatch } from "react-redux";
import {
    Button,
    Card,
    EmptyState,
    Heading,
    Page,
    ResourceList,
    Text,
    InlineStack,
} from "@shopify/polaris";
import { toggleModalDisplay } from "../Actions/Locations";

export function DisplayShopifyLocations({ title, data, editShopifyLocation }) {
    const dispatch = useDispatch();

    return (
        <Page
            title={title}
            subtitle={
                "Changes to the warehouse locations must be made in Shopify when using Shopify Locations. You can use the Edit link to enable the options for In-store Pickup and Local Delivery."
            }
        >
            <Card>
                {data?.length > 0 ? (
                    <ResourceList
                        resourceName={{
                            singular: "location",
                            plural: "locations",
                        }}
                        items={
                            data &&
                            data.map((item) => ({
                                nickname: <span>{item?.name}</span>,
                                id: item.id,
                                address: (
                                    <span>
                                        {item?.address1
                                            ? item.address1 + ","
                                            : null}{" "}
                                        {item?.city} {item?.province_code}{" "}
                                        {item?.zip}, {item?.country_code}
                                    </span>
                                ),
                                carrier_image: (
                                    <img
                                        className="dsl_img"
                                        alt={item?.name}
                                        src={`images/location.png`}
                                    />
                                ),
                            }))
                        }
                        renderItem={(item) => {
                            const { carrier_image, nickname, address, id } =
                                item;

                            return (
                                <ResourceList.Item
                                    media={carrier_image}
                                    id={id}
                                    key={id}
                                >
                                    <div className="dsl_div">
                                        <InlineStack
                                            blockAlign="center"
                                            align="space-between"
                                        >
                                            <InlineStack gap="400">
                                                <Text
                                                    variant="headingMd"
                                                    as="h2"
                                                >
                                                    {nickname}
                                                </Text>
                                                {address}
                                            </InlineStack>
                                            <InlineStack>
                                                <Button
                                                    variant="plain"
                                                    size="slim"
                                                    key={id}
                                                    onClick={() => {
                                                        editShopifyLocation(id);
                                                        dispatch(
                                                            toggleModalDisplay(
                                                                true,
                                                                "SHOPIFY_LOCATION_MODAL"
                                                            )
                                                        );
                                                    }}
                                                >
                                                    Edit
                                                </Button>
                                            </InlineStack>
                                        </InlineStack>
                                    </div>
                                </ResourceList.Item>
                            );
                        }}
                    />
                ) : (
                    <EmptyState
                        heading={"No Shopify locations to show"}
                    ></EmptyState>
                )}
            </Card>
        </Page>
    );
}
