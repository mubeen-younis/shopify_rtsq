import { useDispatch, useSelector } from "react-redux";
import {
    Button,
    EmptyState,
    Page,
    ResourceList,
    Text,
    Card,
    InlineStack,
} from "@shopify/polaris";
import { toggleModalDisplay } from "../Actions/Locations";
import STATES from "../Constants/states";
import { confirmDropshipDelete } from "../Actions/Locations";
import "./component.css";

export function DisplayLocations({
    title,
    data,
    setLocationType,
    editLocation,
    setValidationErrors,
}) {
    const dispatch = useDispatch();
    const { shopOrigin, alertMessageType, modal, locationId } = useSelector(
        (state) => state.app
    );

    return (
        <Page
            title={title}
            subtitle={
                title === "Warehouse Locations"
                    ? `Identify the stocking locations that inventory the items you sell that aren’t
					shipped from a specific drop ship location. If a shopping cart contains items
					that are warehoused and there is more than one warehouse defined, the warehouse
					closest to the ship-to address is used as the ship-from address.`
                    : "Locations that inventory specific items that are drop shipped to the destination. Use the product's settings page to identify it as a drop shipped item and its associated drop ship location. Orders that include drop shipped items will display a single figure for the shipping rate estimate that is equal to the sum of the cheapest option of each shipment required to fulfill the order."
            }
            primaryAction={
                <Button
                    variant="primary"
                    onClick={() => {
                        setValidationErrors({});
                        dispatch(toggleModalDisplay(true, "LOCATION_MODAL"));
                        setLocationType((prevState) => ({
                            ...STATES.locations,
                            location_specific_data:
                                prevState?.location_specific_data?.map(
                                    (item) => ({
                                        ...item,
                                        account_number: null,
                                    })
                                ),
                            location_type:
                                title === "Warehouse Locations" ? 1 : 2,
                        }));
                    }}
                >
                    {title === "Warehouse Locations"
                        ? "Add warehouse"
                        : "Add drop ship"}
                </Button>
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
                                        {item.apartment
                                            ? item.apartment + ", "
                                            : null}
                                        {item.city} {item.state} {item.zip_code}
                                        , {item.country}
                                    </span>
                                ),
                                carrier_image: (
                                    <img
                                    className="table_carrier_img"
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
                                    <div className="table_div">
                                        <InlineStack
                                            align="space-between"
                                            blockAlign="center"
                                        >
                                            <InlineStack gap="400">
                                                <Text
                                                    variant="headingMd"
                                                    as="h2"
                                                >
                                                    {nickname}
                                                </Text>
                                                <InlineStack>
                                                    {address}
                                                </InlineStack>
                                            </InlineStack>
                                            <InlineStack gap="400">
                                                <Button
                                                    variant="plain"
                                                    size="slim"
                                                    key={id}
                                                    onClick={() => {
                                                        editLocation(id);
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

                                                <Button
                                                    variant="plain"
                                                    key={id}
                                                    id={id}
                                                    size="slim"
                                                    tone="critical"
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
                                            </InlineStack>
                                        </InlineStack>
                                    </div>
                                </ResourceList.Item>
                            );
                        }}
                    />
                ) : (
                    <EmptyState
                        heading={
                            title === "Warehouse Locations"
                                ? "No warehouse locations to show"
                                : "No drop ship locations to show"
                        }
                    >
                        <p>
                            {title === "Warehouse Locations"
                                ? "Add warehouse locations to the list."
                                : "Add drop ship locations to the list."}
                        </p>
                    </EmptyState>
                )}
            </Card>
        </Page>
    );
}
