import { LegacyCard, Checkbox } from "@shopify/polaris";

const PalletSettings = ({ state, index, onChange, ltlPallet }) => {
    return (
        <LegacyCard title="Pallet properties" sectioned>
            <p>
                These settings are only active when the Pallets feature is
                enabled.
            </p>

            <Checkbox
                label="Allow item to be rotated vertically when placing it in a pallet"
                checked={state?.pallet_item_ship_as === 4 || false}
                onChange={(checked) => {
                    onChange(index, "pallet_item_ship_as", checked ? 4 : 0);
                }}
                disabled={!ltlPallet}
            />
            <br />
            <Checkbox
                label="This item ships as its own handling unit"
                checked={state?.pallet_item_ship_as === 1 || false}
                onChange={(checked) =>
                    onChange(index, "pallet_item_ship_as", checked ? 1 : 0)
                }
                disabled={!ltlPallet}
            />
            <br />
            <Checkbox
                label="This item ships as multiple handling units"
                checked={state?.pallet_item_ship_as === 2 || false}
                onChange={(checked) =>
                    onChange(index, "pallet_item_ship_as", checked ? 2 : 0)
                }
                disabled={!ltlPallet}
            />
        </LegacyCard>
    );
};

export default PalletSettings;
