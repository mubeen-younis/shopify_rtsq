import { LegacyCard, Checkbox } from "@shopify/polaris";

const SmallBoxSize = ({ state, index, onChange, smallBox }) => {
    return (
        <LegacyCard title="Boxing properties" sectioned>
            <p>
                These settings are only active when the Standard Box Sizes
                feature is enabled.
            </p>

            <Checkbox
                label="Allow item to be rotated vertically when placing it in a box"
                checked={state.item_ship_as === 4 || false}
                onChange={(checked) => {
                    onChange(index, "item_ship_as", checked ? 4 : 0);
                }}
                disabled={!smallBox}
            />
            <br />
            <Checkbox
                label="This item ships as its own package"
                checked={state.item_ship_as === 1 || false}
                onChange={(checked) =>
                    onChange(index, "item_ship_as", checked ? 1 : 0)
                }
                disabled={!smallBox}
            />
            <br />
            {/* 
			Added for ticket# 1679630086
			 */}
            <Checkbox
                label="This item ships as its own package if it is the only item in the cart"
                checked={state.item_ship_as === 3 || false}
                onChange={(checked) =>
                    onChange(index, "item_ship_as", checked ? 3 : 0)
                }
                disabled={!smallBox}
            />
            <br />

            <Checkbox
                label="This item ships as multiple packages (not compatible with the USPS and Canada Post integrations)"
                checked={state.item_ship_as === 2 || false}
                onChange={(checked) => {
                    onChange(index, "item_ship_as", checked ? 2 : 0);
                }}
                disabled={!smallBox}
            />
        </LegacyCard>
    );
};

export default SmallBoxSize;
