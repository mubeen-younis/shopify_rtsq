import { useDispatch, useSelector } from "react-redux";
import {
    Button,
    Card,
    EmptyState,
    Heading,
    Page,
    ResourceList,
    Stack,
} from "@shopify/polaris";
import { toggleModalDisplay } from "../Actions/Locations";
import { confirmDropshipDelete } from "../Actions/Locations";

export function DisplayShopifyLocations({
    title,
    data,

    editShopifyLocation,
}) {
    const dispatch = useDispatch();
    const { shopOrigin, alertMessageType, modal, locationId } = useSelector(
        (state) => state.app
    );

    return (
        <Page
            title={title}
            subtitle={
                title ===
                "Changes to the warehouse locations must be made in Shopify when using Shopify Locations. You can use the Edit link to enable the options for In-store Pickup and Local Delivery.."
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
                                nickname: <span>{item.nickname}</span>,
                                id: item.uuid ?? item.location_id,
                                type: item.type,
                                address: (
                                    <span>
                                        {item.address
                                            ? item.address + ","
                                            : null}{" "}
                                        {item.city} {item.state} {item.zip_code}
                                        , {item.country}
                                    </span>
                                ),
                                carrier_image: (
                                    <img
                                        style={{ width: "30px" }}
                                        alt={item.nickname}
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
                                    <Stack alignment="center">
                                        <Stack.Item fill>
                                            <Heading>{nickname}</Heading>
                                            {address}
                                        </Stack.Item>
                                        <Stack.Item>
                                            <Button
                                                plain
                                                size="slim"
                                                key={id}
                                                onClick={() => {
                                                    editShopifyLocation(id);
                                                    dispatch(
                                                        toggleModalDisplay(
                                                            true,
                                                            "LOCATION_MODAL"
                                                        )
                                                    );
                                                }}
                                            >
                                                Edit
                                            </Button>
                                        </Stack.Item>
                                        <Stack.Item>
                                            <Button
                                                plain
                                                key={id}
                                                id={id}
                                                size="slim"
                                                destructive
                                                onClick={() => {
                                                    dispatch({
                                                        type: "SET_LOCATION_ID",
                                                        payload: id,
                                                    });
                                                    dispatch(
                                                        confirmDropshipDelete(
                                                            id,
                                                            shopOrigin
                                                        )
                                                    );
                                                }}
                                                loading={
                                                    alertMessageType ===
                                                        "loading" &&
                                                    locationId === id &&
                                                    !modal.open
                                                }
                                            >
                                                Delete
                                            </Button>
                                        </Stack.Item>
                                    </Stack>
                                </ResourceList.Item>
                            );
                        }}
                    />
                ) : (
                    <EmptyState
                        heading={"No shopify locations to show"}
                    ></EmptyState>
                )}
            </Card>
        </Page>
    );
}
