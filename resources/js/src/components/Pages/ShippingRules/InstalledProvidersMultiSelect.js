import {
    Tag,
    Select,
    TextContainer,
    LegacyStack,
    FormLayout,
} from "@shopify/polaris";

import { useState, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";

export default function InstalledProvidersMultiSelect() {
    const { installedProviders } = useSelector((state) => state.app);
    console.log("installedProviders", installedProviders);
    // Define options with value-label pairs
    const deselectedOptions = useMemo(
        () => [
            { value: "1", label: "Rustic" },
            { value: "2", label: "Antique" },
            { value: "3", label: "Vinyl" },
            { value: "4", label: "Vintage" },
            { value: "5", label: "Refurbished" },
        ],
        []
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
    const [options, setOptions] = useState(deselectedOptions);

    const updateSelection = useCallback(
        (selected) => {
            const updatedSelection = selectedOptions.includes(selected)
                ? selectedOptions.filter((option) => option !== selected)
                : [...selectedOptions, selected];
            setSelectedOptions(updatedSelection);
            console.log("updatedSelection", updatedSelection);
        },
        [selectedOptions]
    );

    const removeTag = useCallback(
        (tag) => () => {
            setSelectedOptions((prev) =>
                prev.filter((option) => option !== tag)
            );
        },
        []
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
                    label="Installed providers"
                    options={options.map(({ label, value }) => ({
                        label,
                        value,
                        // disabled: selectedOptions.includes(value), // Optional: disable selected options
                    }))}
                    helpText="Apply rule to a specific installed provider, You can select multiple as well"
                    //value={selectedOptions}
                    onChange={updateSelection}
                    placeholder="Select installed providers"
                />
            </FormLayout.Group>
            {/* <FormLayout.Group> */}
            <TextContainer>
                <LegacyStack>{tagsMarkup}</LegacyStack>
            </TextContainer>
            {/* </FormLayout.Group> */}
        </FormLayout>
    );
}
