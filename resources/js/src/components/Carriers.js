import { useCallback, useState } from "react";
import {
    LegacyCard,
    LegacyStack,
    Button,
    Loading,
    ResourceList,
    ResourceItem,
    Text,
    // Tooltip,
    // List,
} from "@shopify/polaris";
import { useDispatch, useSelector } from "react-redux";
import PageSkeleton from "../components/PageSkeleton";
import { useEffect } from "react";
import { saveEnabledProviders } from "../Actions/Carrriers";

const Carriers = ({ slug, id }) => {
    const { carriers, installedCarriers } = useSelector((state) => state.app);
    const [selectedItems, setSelectedItems] = useState([]);
    const dispatch = useDispatch();
    const { shopOrigin, alertMessageType } = useSelector((state) => state.app);

    useEffect(() => {
        setSelectedItems(installedCarriers?.map((ic) => ic.id));
    }, [installedCarriers, carriers]);

    const resourceName = {
        singular: "carrier",
        plural: "carriers",
    };

    const onSubmit = useCallback(async () => {
        let selectedCarriers = [];

        selectedItems.forEach((item) => {
            for (const carr of carriers) {
                if (carr.id === item) {
                    selectedCarriers.push({
                        id: carr.id,
                        value: carr.value,
                    });
                }
            }
        });

        dispatch(saveEnabledProviders(slug, id, selectedCarriers, shopOrigin));
    }, [dispatch, slug, id, shopOrigin, selectedItems, carriers]);

    return carriers && installedCarriers ? (
        <>
            <ResourceList
                resourceName={resourceName}
                items={carriers}
                renderItem={renderItem}
                selectedItems={selectedItems}
                onSelectionChange={setSelectedItems}
                selectable
            />

            <LegacyCard.Section>
                <LegacyStack distribution="trailing">
                    <Button
                        primary
                        onClick={onSubmit}
                        disabled={!selectedItems?.length}
                        loading={alertMessageType === "loading"}
                    >
                        Save
                    </Button>
                </LegacyStack>
            </LegacyCard.Section>
        </>
    ) : (
        <PageSkeleton>
            <Loading />
        </PageSkeleton>
    );
};

function renderItem(item) {
    const { id, carrier_name, image_src, scac } = item;

    const setImageSize = () => {
        const style = {
            objectFit: "cover",
        };

        const SCACS = ["oakh", "odfl", "saia"];

        if (SCACS.includes(scac?.toLowerCase())) {
            style.maxHeight = "70px";
            style.marginRight = "1.2em";
        } else style.maxWidth = "100px";

        return style;
    };

    return (
        <ResourceItem
            id={id}
            accessibilityLabel={`View details for ${carrier_name}`}
        >
            <LegacyStack distribution="equalSpacing" alignment="center">
                <LegacyStack.Item fill>
                    <h3>
                        {/* <Tooltip
							content={
								<List>
									<List.Item>Item 1 text</List.Item>
									<List.Item>Item 2 text</List.Item>
									<List.Item>Item 3 text</List.Item>
								</List>
							}
							dismissOnMouseOut
							key={id}
							preferredPosition='above'
						>
						</Tooltip> */}
                        <Text as="span" fontWeight="semibold">
                            {carrier_name}
                        </Text>
                    </h3>
                </LegacyStack.Item>
                <LegacyStack.Item>
                    <img
                        src={`/carrier_logos/${image_src}`}
                        alt={carrier_name}
                        style={setImageSize()}
                    />
                </LegacyStack.Item>
            </LegacyStack>
        </ResourceItem>
    );
}

export default Carriers;
