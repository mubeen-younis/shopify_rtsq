import {
    Tag,
    Select,
    TextContainer,
    LegacyStack,
    FormLayout,
} from "@shopify/polaris";

import { useState, useCallback, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";

export default function InstalledProvidersMultiSelect({
    onSelectionChange,
    shippingRuleState,
}) {
    const { installedProviders } = useSelector((state) => state.app);

    const deselectedOptions = useMemo(
        () =>
            installedProviders
                .slice() // Create a shallow copy to avoid mutating the original arr
                .sort((a, b) => a.nickname.localeCompare(b.nickname))
                .filter((provider) => provider?.status == 1)
                .map((provider) => ({
                    value: provider.installed_provider_id.toString(),
                    label: `${provider.nickname}`,
                })),
        [installedProviders]
    );

    const activeProviders = useMemo(
        () =>
            installedProviders
                .filter((provider) => provider?.status == 1)
                .map((provider) => ({
                    id: provider.installed_provider_id.toString(),
                })),
        [installedProviders]
    );

    // Create a map to quickly look up labels by value
    const optionsMap = useMemo(
        () =>
            new Map(
                deselectedOptions.map((option) => [option.value, option.label])
            ),
        [deselectedOptions]
    );

    const [selectedOptions, setSelectedOptions] = useState([]);

    useEffect(() => {
        if (shippingRuleState.installed_providers) {
            const activeProviderIds = new Set(
                activeProviders?.map((provider) => provider.id)
            );
            // If there are no active providers, handle it accordingly
            //size we use to check in Sets the length of unique objects
            if (activeProviderIds?.size === 0) {
                setSelectedOptions([]);
                onSelectionChange([]);
                return; // Exit the effect
            }

            const formatted = shippingRuleState.installed_providers
                .filter((provider) =>
                    activeProviderIds?.has(
                        provider.installed_provider_id.toString()
                    )
                )
                .map((provider) => provider.installed_provider_id.toString());

            setSelectedOptions(formatted || []);

            onSelectionChange(formatted || []);
        }
    }, [shippingRuleState?.installed_providers, activeProviders]); // Ensure to include dependencies

    const [options] = useState(deselectedOptions);

    const updateSelection = (selected) => {
        const updatedSelection = selectedOptions.includes(selected)
            ? selectedOptions.filter((option) => option !== selected)
            : [...selectedOptions, selected];

        setSelectedOptions(updatedSelection);

        onSelectionChange(updatedSelection);
    };

    const removeTag = useCallback(
        (tag) => () => {
            const updatedSelection = selectedOptions.filter(
                (option) => option !== tag
            );
            setSelectedOptions(updatedSelection);

            onSelectionChange(updatedSelection);
        },
        [selectedOptions, onSelectionChange]
    );

    // Convert selected values to labels using the map
    const tagsMarkup = selectedOptions.map((value) => {
        const label = optionsMap.get(value);
        return (
            <Tag key={`option-${value}`} onRemove={removeTag(value)}>
                {label}
            </Tag>
        );
    });

    return (
        <FormLayout>
            <FormLayout.Group>
                <Select
                    multiple
                    label="Shipping provider's nickname"
                    options={options.map(({ label, value }) => ({
                        label,
                        value,
                    }))}
                    helpText="Select specific providers to apply the rule. Multiple selections are allowed. If none are selected, the rule will apply to all providers by default."
                    value={selectedOptions}
                    onChange={updateSelection}
                    placeholder="Select installed providers"
                />
            </FormLayout.Group>

            <TextContainer>
                <LegacyStack>{tagsMarkup}</LegacyStack>
            </TextContainer>
        </FormLayout>
    );
}
