import { useCallback, useState } from "react";
import {
    Button,
    Loading,
    ResourceList,
    ResourceItem,
    Text,
    InlineStack,
    Modal,
    Spinner,
    // Tooltip,
    // List,
} from "@shopify/polaris";
import { useDispatch, useSelector } from "react-redux";
import PageSkeleton from "../components/PageSkeleton";
import { useEffect } from "react";
import { saveEnabledProviders } from "../Actions/Carrriers";
import ModalWrapper from "../utils/ModalComponent";
import { toggleModalDisplay } from "../Actions/Locations";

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

        try {
            // Dispatch the save action
            await dispatch(saveEnabledProviders(slug, id, selectedCarriers, shopOrigin));

            // Close the modal upon successful save
            dispatch(toggleModalDisplay(false, ""));
        } catch (error) {
            console.error("Error saving carriers:", error);
            // Optionally handle the error
        }
    }, [dispatch, slug, id, shopOrigin, selectedItems, carriers]);


    return (
        <ModalWrapper
            title="Carriers"
            primaryAction={{
                content: "Save",
                onAction: onSubmit, // Handle the form submission
                loading: alertMessageType === "loading",
                primary: true,
            }}
            secondaryActions={[
                {
                    content: "Close",
                    onAction: () => {
                        dispatch(toggleModalDisplay(false, ""));
                    },
                },
            ]}
            large={true}
            type="QUOTE_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                {" "}
                {carriers && installedCarriers ? (
                    <>
                        <ResourceList
                            resourceName={resourceName}
                            items={carriers}
                            renderItem={renderItem}
                            selectedItems={selectedItems}
                            onSelectionChange={setSelectedItems}
                            selectable
                        />

                        {/* <InlineStack align="end" blockAlign="end">
                            <Button
                                primary
                                onClick={onSubmit}
                                disabled={!selectedItems?.length}
                                loading={alertMessageType === "loading"}
                            >
                                Save
                            </Button>
                        </InlineStack> */}
                    </>
                ) :  (
                    <div className="spinner">
                        <Spinner />
                    </div>
                )
                // (
                //     <PageSkeleton>
                //         <Loading />
                //     </PageSkeleton>
                // )
                }
            </Modal.Section>
        </ModalWrapper>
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
            <InlineStack align="space-between" blockAlign="center">
                <InlineStack>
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
                </InlineStack>
                <InlineStack>
                    <img
                        src={`/carrier_logos/${image_src}`}
                        alt={carrier_name}
                        style={setImageSize()}
                    />
                </InlineStack>
            </InlineStack>
        </ResourceItem>
    );
}

export default Carriers;
