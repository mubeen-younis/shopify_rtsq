import {
    Tag,
    Select,
    TextContainer,
    LegacyStack,
    FormLayout,
} from "@shopify/polaris";

import { useState, useCallback, useMemo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function InstalledProvidersMultiSelect({
    onSelectionChange,
    shippingRuleState,
    setInitialSelectedOptions,
}) {
    const { installedProviders } = useSelector((state) => state.app);

    const deselectedOptions = useMemo(
        () =>
            installedProviders
                .slice() // Create a shallow copy to avoid mutating the original arr
                .sort((a, b) => a.nickname.localeCompare(b.nickname))
                .map((provider) => ({
                    value: provider.installed_provider_id.toString(),
                    label: `${provider.nickname}`,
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
            const formatted = shippingRuleState.installed_providers.map(
                (provider) => provider.installed_provider_id.toString()
            );

            setSelectedOptions(formatted);

            onSelectionChange(formatted);
        }
    }, []);

    const [options] = useState(deselectedOptions);

    const updateSelection = (selected) => {
        const updatedSelection = selectedOptions.includes(selected)
            ? selectedOptions.filter((option) => option !== selected)
            : [...selectedOptions, selected];
        console.log(updatedSelection, "updated");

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
                    label="Shipping providers nickname"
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
