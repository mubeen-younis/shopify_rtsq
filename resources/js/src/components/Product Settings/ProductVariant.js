import { Fragment } from "react";
import {
    Card,
    FormLayout,
    Select,
    Checkbox,
    Button,
    TextField,
    Tooltip,
    Text,
    InlineStack,
    BlockStack,
    Divider,
} from "@shopify/polaris";
import { appBridgeRedirect } from "../../utils/appBridge";
import SmallBoxSize from "./SmallBoxSize";
import PalletSettings from "./PalletSettings";
import { nonNegaiveValue, percentageValue } from "../../utils/helper";
import "../component.css";

function VariantComponent({
    productSettings,
    onChange,
    index,
    dropships,
    count,
    copyShippingMethod,
    copyShippingParams,
    title,
    productImg,
    params,
    smallBox,
    ltlPallet,
    isLtlProvEnabled,
}) {
    const decimalPlaces = "0.001";
    const offsetLabelToolTip = (
        <p>
            <InlineStack gap={100}>
            Fulfillment offset days{" "}
            {/* <Tooltip
                preferredPosition="mostSpace"
                content="This setting will work when the Delivery Estimate feature is enabled."
            >
                <Button plain> [ ? ]</Button>
            </Tooltip> */}
            <div class="tooltip_product">
                [ ? ]
                <span class="tooltiptext_product">
                This setting will work when the Delivery Estimate feature is enabled.
                </span>
            </div>
            </InlineStack>
        </p>
    );

    return (
        <Card>
            <BlockStack gap={300}>
                <div className="mb-5">
                    <div className="mb-5">
                        {/* {index === 0 && (
                            <FormLayout.Group>
                                <InlineStack align="center">
                                    <Text variant="headingXl" as="p">
                                        {title}
                                    </Text>
                                </InlineStack>
                            </FormLayout.Group>
                        )} */}

                        <FormLayout.Group>
                            <InlineStack
                                align="space-between"
                                blockAlign="center"
                            >
                                <Text variant="headingLg" as="p">
                                    {productSettings.name ||
                                        productSettings.variant_title}
                                </Text>
                                <span></span>
                            </InlineStack>
                        </FormLayout.Group>

                        <FormLayout.Group>
                            <InlineStack
                                align="space-between"
                                blockAlign="center"
                            >
                                {index === 0 && (
                                    <div>
                                        <img
                                            src={
                                                productImg ||
                                                "https://cdn.shopify.com/s/images/admin/no-image-large.gif?da5ac9ca38617f8fcfb1ee46268f66d451ca66b4"
                                            }
                                            alt={
                                                productSettings.name ||
                                                productSettings.variant_title
                                            }
                                            width="150"
                                        />
                                    </div>
                                )}

                                <BlockStack blockAlign="end" align="end">
                                    <Fragment>
                                        <div
                                            style={{
                                                display: "flex",
                                                justifyContent: "flex-end",
                                                flexDirection: "column",
                                            }}
                                        >
                                            <FormLayout.Group>
                                                <Checkbox
                                                    label="Quote as a parcel shipment"
                                                    checked={
                                                        +productSettings.quote_as_parcel ===
                                                        1
                                                    }
                                                    onChange={(val) => {
                                                        onChange(
                                                            index,
                                                            "quote_as_ltl",
                                                            0
                                                        );
                                                        onChange(
                                                            index,
                                                            "quote_as_parcel",
                                                            val ? 1 : 0
                                                        );
                                                    }}
                                                />
                                            </FormLayout.Group>

                                            <FormLayout.Group>
                                                <Checkbox
                                                    label="Quote as an LTL shipment"
                                                    checked={
                                                        +productSettings.quote_as_ltl ===
                                                        1
                                                    }
                                                    onChange={(val) => {
                                                        onChange(
                                                            index,
                                                            "quote_as_ltl",
                                                            val ? 1 : 0
                                                        );
                                                        onChange(
                                                            index,
                                                            "quote_as_parcel",
                                                            0
                                                        );
                                                    }}
                                                />
                                            </FormLayout.Group>
                                        </div>
                                    </Fragment>
                                </BlockStack>
                            </InlineStack>
                        </FormLayout.Group>

                        <FormLayout.Group>
                            <InlineStack align="center">
                                {count > 1 && index === 0 && (
                                    <FormLayout.Group>
                                        <InlineStack align="center">
                                            <Button
                                                variant="primary"
                                                onClick={copyShippingMethod}
                                            >
                                                Copy shipping method to all
                                                variants
                                            </Button>
                                        </InlineStack>
                                    </FormLayout.Group>
                                )}
                            </InlineStack>
                        </FormLayout.Group>
                    </div>

                    <Divider />
                </div>

                <div className="mb-5">
                    <BlockStack gap={300}>
                        <FormLayout.Group>
                            <TextField
                                type="number"
                                step={decimalPlaces}
                                min={decimalPlaces}
                                label="Weight (lbs)"
                                requiredIndicator={
                                    productSettings?.quote_as_ltl ||
                                    productSettings?.quote_as_parcel
                                }
                                value={productSettings.weight}
                                onChange={(val) =>
                                    onChange(index, "weight", val)
                                }
                            />
                            <Select
                                label="Freight class"
                                options={[
                                    { label: "No Freight Class", value: "" },
                                    { label: "50", value: "50" },
                                    { label: "55", value: "55" },
                                    { label: "60", value: "60" },
                                    { label: "65", value: "65" },
                                    { label: "70", value: "70" },
                                    { label: "77.5", value: "77.5" },
                                    { label: "85", value: "85" },
                                    { label: "90", value: "90" },
                                    { label: "92.5", value: "92.5" },
                                    { label: "100", value: "100" },
                                    { label: "110", value: "110" },
                                    { label: "125", value: "125" },
                                    { label: "150", value: "150" },
                                    { label: "175", value: "175" },
                                    { label: "200", value: "200" },
                                    { label: "250", value: "250" },
                                    { label: "300", value: "300" },
                                    { label: "400", value: "400" },
                                    { label: "500", value: "500" },
                                    {
                                        label: "Density Based",
                                        value: "Density Based",
                                    },
                                ]}
                                value={productSettings.freight_class}
                                onChange={(val) =>
                                    onChange(index, "freight_class", val)
                                }
                            />

                            <TextField
                                label="NMFC"
                                value={productSettings.nmfc}
                                onChange={(val) => {
                                    if (val.length < 10) {
                                        onChange(index, "nmfc", val);
                                    }
                                }}
                                maxLength={9}
                                // title='Only numbers and dashes are allowed with a length of 9 characters'
                                // pattern='[0-9-]{9}'
                            />
                        </FormLayout.Group>

                        <FormLayout.Group>
                            <TextField
                                type="number"
                                step={decimalPlaces}
                                min={0}
                                label="Length (in)"
                                value={productSettings.length}
                                onChange={(val) =>
                                    onChange(index, "length", val)
                                }
                            />
                            <TextField
                                type="number"
                                step={decimalPlaces}
                                min={0}
                                label="Width (in)"
                                value={productSettings.width}
                                onChange={(val) =>
                                    onChange(index, "width", val)
                                }
                            />
                            <TextField
                                type="number"
                                step={decimalPlaces}
                                min={0}
                                label="Height (in)"
                                value={productSettings.height}
                                onChange={(val) =>
                                    onChange(index, "height", val)
                                }
                            />
                        </FormLayout.Group>

                        <FormLayout.Group>
                            <SmallBoxSize
                                state={productSettings}
                                onChange={onChange}
                                index={index}
                                smallBox={smallBox}
                            />
                        </FormLayout.Group>

                        <FormLayout.Group>
                            <PalletSettings
                                state={productSettings}
                                onChange={onChange}
                                index={index}
                                ltlPallet={ltlPallet}
                            />
                        </FormLayout.Group>

                        <FormLayout.Group>
                            {/* <InlineStack> */}
                            <TextField
                                label="Markup"
                                helpText="Amount excluding tax. Enter an amount, e.g 3.75, or a percentage, e.g, 5%. Leave
							blank to disable."
                                type="text"
                                maxLength={7}
                                value={productSettings?.markup}
                                onChange={(val) => {
                                    if (percentageValue(val))
                                        onChange(index, "markup", val);
                                }}
                            />
                            <div style={{ marginBottom: "20px" }}>
                                <TextField
                                    label={offsetLabelToolTip}
                                    type="number"
                                    helpText="The number of days the ship date needs to be moved to allow for the processing of
                             the order."
                                    placeholder="Fulfillment offset days, e.g. 2"
                                    min={1}
                                    max={8}
                                    value={productSettings?.offset_days}
                                    onChange={(val) => {
                                        if (nonNegaiveValue(val))
                                            onChange(index, "offset_days", val);
                                    }}
                                />
                            </div>
                            {/* </InlineStack> */}
                        </FormLayout.Group>

                        <FormLayout.Group>
                            <Checkbox
                                label="Dropship this product"
                                checked={productSettings.dropship_enabled}
                                onChange={(val) =>
                                    onChange(index, "dropship_enabled", val)
                                }
                                disabled={!dropships.length}
                            />
                        </FormLayout.Group>

                        {!dropships.length && (
                            <FormLayout.Group>
                                <p>
                                    Add new drop ship{" "}
                                    <Button
                                        plain
                                        onClick={() =>
                                            appBridgeRedirect(
                                                params,
                                                "APP",
                                                "/locations",
                                                false,
                                                true
                                            )
                                        }
                                    >
                                        here
                                    </Button>
                                </p>
                            </FormLayout.Group>
                        )}

                        <FormLayout.Group>
                            <Select
                                label="Dropship location"
                                options={[
                                    { label: "Select Dropship", value: null },
                                    ...dropships.map((ds) => ({
                                        label: `${ds.nickname} - ${
                                            ds.address ? ds.address + ", " : ""
                                        } ${ds.city}, ${ds.zip_code}, ${
                                            ds.state
                                        }`,
                                        value: Number(ds.id).toString(),
                                    })),
                                ]}
                                value={
                                    Number(
                                        productSettings.dropship_location
                                    ).toString() || ""
                                }
                                onChange={(val) =>
                                    onChange(index, "dropship_location", val)
                                }
                                disabled={!productSettings.dropship_enabled}
                            />
                        </FormLayout.Group>

                        <FormLayout.Group>
                            <InlineStack gap={300}>
                                <Checkbox
                                    label="Hazardous material"
                                    checked={productSettings.hazardous_enabled}
                                    onChange={(val) =>
                                        onChange(
                                            index,
                                            "hazardous_enabled",
                                            val
                                        )
                                    }
                                />
                                <Checkbox
                                    label="Insurance"
                                    checked={productSettings.insurance}
                                    onChange={(val) =>
                                        onChange(index, "insurance", val)
                                    }
                                />
                            </InlineStack>
                        </FormLayout.Group>

                        {count > 1 && index === 0 && (
                            <FormLayout.Group>
                                <InlineStack align="center">
                                    <Button
                                        variant="primary"
                                        onClick={() => copyShippingParams()}
                                    >
                                        Copy shipping parameters to all variants
                                    </Button>
                                </InlineStack>
                            </FormLayout.Group>
                        )}
                    </BlockStack>
                </div>
            </BlockStack>
        </Card>
    );
}

export default VariantComponent;
