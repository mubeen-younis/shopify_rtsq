import { useDispatch } from "react-redux";
import {
    Button,
    LegacyCard,
    EmptyState,
    Heading,
    Page,
    ResourceList,
    LegacyStack,
    Text,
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
            <LegacyCard>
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
                                        style={{ width: "30px" }}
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
                                    <LegacyStack alignment="center">
                                        <LegacyStack.Item fill>
                                            <Text variant="headingMd" as="h2">
                                                {nickname}
                                            </Text>
                                            {address}
                                        </LegacyStack.Item>
                                        <LegacyStack.Item>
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
                                        </LegacyStack.Item>
                                    </LegacyStack>
                                </ResourceList.Item>
                            );
                        }}
                    />
                ) : (
                    <EmptyState
                        heading={"No Shopify locations to show"}
                    ></EmptyState>
                )}
            </LegacyCard>
        </Page>
    );
}
