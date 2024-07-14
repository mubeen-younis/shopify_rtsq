import React, { useCallback } from "react";
import {
    FormLayout,
    LegacyStack,
    TextField,
    Select,
    Text,
} from "@shopify/polaris";

const domestic_services = [
        {
            label: "Next Day Air discount (%)",
            index: "01_p",
            value: "42.0",
        },
        {
            label: "Next Day Air Saver discount (%)",
            index: "13_p",
            value: "42.0",
        },
        {
            label: "2nd Day Air discount (%)",
            index: "02_p",
            value: "42.0",
        },
        {
            label: "3 Day Select discount (%)",
            index: "12_p",
            value: "30.0",
        },
        {
            label: "3 Day Select minimum ($)",
            index: "12_c",
            value: "10.63",
        },
        {
            label: "Ground discount (%)",
            index: "03_p",
            value: "10.0",
        },
        {
            label: "Ground minimum ($)",
            index: "03_c",
            value: "7.57",
        },
    ],
    international_services = [
        {
            label: "Worldwide Express discount (%)",
            index: "07_p",
            value: "46.0",
        },
        {
            label: "Worldwide Saver discount (%)",
            index: "65_p",
            value: "46.0",
        },
        {
            label: "World Expedited discount (%)",
            index: "08_p",
            value: "46.0",
        },
        {
            label: "Standard to Canada discount (%)",
            index: "11_p",
            value: "13.0",
        },
        {
            label: "Standard to Canada minimum ($)",
            index: "11_c",
            value: "19.96",
        },
    ];

const options = [
    { label: "Basic", value: "1" },
    { label: "Shopify", value: "2" },
    { label: "Advanced", value: "3" },
];

const ShopifyShipping = ({ state, handleChange }) => {
    const handleStateChange = useCallback(
        (index, value, service_type) => {
            handleChange((prevState) => ({
                ...prevState,
                discounts: {
                    ...prevState.discounts,
                    [service_type]: {
                        ...prevState?.discounts?.[service_type],
                        [index]: value,
                    },
                },
            }));
        },
        [handleChange]
    );

    return (
        <FormLayout>
            <Select
                label="Shopify plan"
                options={options}
                value={state.shopify_plan || options[0].value}
                onChange={(opt) =>
                    handleChange((prevState) => ({
                        ...prevState,
                        shopify_plan: opt,
                    }))
                }
            />

            <LegacyStack distribution="fillEvenly">
                <LegacyStack.Item>
                    <FormLayout>
                        <LegacyStack
                            alignment="center"
                            distribution="equalSpacing"
                        >
                            <Text variant="headingMd" as="h2">
                                Domestic Services:
                            </Text>
                        </LegacyStack>

                        {domestic_services.map((ds) => (
                            <LegacyStack
                                alignment="center"
                                distribution="equalSpacing"
                            >
                                <LegacyStack.Item>{ds.label}</LegacyStack.Item>
                                <LegacyStack.Item>
                                    <TextField
                                        type="number"
                                        step="0.01"
                                        value={
                                            state?.discounts
                                                ?.domestic_services?.[
                                                ds.index
                                            ] || ds.value
                                        }
                                        onChange={(value) =>
                                            handleStateChange(
                                                ds.index,
                                                value,
                                                "domestic_services"
                                            )
                                        }
                                    />
                                </LegacyStack.Item>
                            </LegacyStack>
                        ))}
                    </FormLayout>
                </LegacyStack.Item>

                <LegacyStack.Item>
                    <FormLayout>
                        <LegacyStack
                            alignment="center"
                            distribution="equalSpacing"
                        >
                            <Text variant="headingMd" as="h2">
                                International Services:
                            </Text>
                        </LegacyStack>

                        {international_services.map((is) => (
                            <LegacyStack
                                alignment="center"
                                distribution="equalSpacing"
                            >
                                <LegacyStack.Item>{is.label}</LegacyStack.Item>
                                <LegacyStack.Item>
                                    <TextField
                                        type="number"
                                        step="0.01"
                                        value={
                                            state?.discounts
                                                ?.international_services?.[
                                                is.index
                                            ] || is.value
                                        }
                                        onChange={(value) =>
                                            handleStateChange(
                                                is.index,
                                                value,
                                                "international_services"
                                            )
                                        }
                                    />
                                </LegacyStack.Item>
                            </LegacyStack>
                        ))}
                    </FormLayout>
                </LegacyStack.Item>
            </LegacyStack>
        </FormLayout>
    );
};

export default ShopifyShipping;
