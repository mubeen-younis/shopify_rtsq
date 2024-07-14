import { useState, useCallback, memo } from "react";
import "@shopify/polaris/build/esm/styles.css";
import {
    Page,
    ResourceList,
    LegacyCard,
    TextField,
    Filters,
    Avatar,
} from "@shopify/polaris";
import { isEmpty, disambiguateLabel } from "./../../utils/helper";

function Activity() {
    const [taggedWith, setTaggedWith] = useState(null);
    const [queryValue, setQueryValue] = useState(null);

    const handleTaggedWithChange = useCallback(
        (value) => setTaggedWith(value),
        []
    );
    const handleQueryValueChange = useCallback(
        (value) => setQueryValue(value),
        []
    );

    const handleTaggedWithRemove = useCallback(() => setTaggedWith(null), []);
    const handleQueryValueRemove = useCallback(() => setQueryValue(null), []);

    const handleClearAll = useCallback(() => {
        handleTaggedWithRemove();
        handleQueryValueRemove();
    }, [handleQueryValueRemove, handleTaggedWithRemove]);

    const filters = [
        {
            key: "taggedWith",
            label: "Filter by request status",
            filter: (
                <TextField
                    label="Filter by request status"
                    value={taggedWith}
                    onChange={handleTaggedWithChange}
                    labelHidden
                />
            ),
            shortcut: true,
            hideClearButton: true,
        },
    ];

    const appliedFilters = !isEmpty(taggedWith)
        ? [
              {
                  key: "taggedWith",
                  label: disambiguateLabel("taggedWith", taggedWith),
                  onRemove: handleTaggedWithRemove,
              },
          ]
        : [];

    return (
        <Page title="Activity" subtitle="Export">
            <LegacyCard title="Setup Checklist">
                <LegacyCard.Section
                    title="Sync you shop data"
                    actions={[{ content: "Get Started" }]}
                >
                    <p>View a summary of your online store’s performance.</p>
                </LegacyCard.Section>
                <LegacyCard.Section
                    title="Sync you shop data"
                    actions={[{ content: "Get Started" }]}
                >
                    <p>
                        View a summary of your online store’s performance,
                        including sales, visitors, top products, and referrals.
                    </p>
                </LegacyCard.Section>
                <LegacyCard.Section
                    title="Sync you shop data"
                    actions={[{ content: "Get Started" }]}
                >
                    <p>
                        View a summary of your online store’s performance,
                        including sales, visitors, top products, and referrals.
                    </p>
                </LegacyCard.Section>
                <LegacyCard.Section
                    title="Sync you shop data"
                    actions={[{ content: "Get Started" }]}
                >
                    <p>
                        View a summary of your online store’s performance,
                        including sales, visitors, top products, and referrals.
                    </p>
                </LegacyCard.Section>
                <LegacyCard.Section
                    title="Sync you shop data"
                    actions={[{ content: "Get Started" }]}
                >
                    <p>
                        View a summary of your online store’s performance,
                        including sales, visitors, top products, and referrals.
                    </p>
                </LegacyCard.Section>
                <LegacyCard.Section
                    title="Sync you shop data"
                    actions={[{ content: "Get Started" }]}
                >
                    <p>
                        View a summary of your online store’s performance,
                        including sales, visitors, top products, and referrals.
                    </p>
                </LegacyCard.Section>
            </LegacyCard>
            <LegacyCard>
                <ResourceList
                    resourceName={{ singular: "customer", plural: "customers" }}
                    filterControl={
                        <Filters
                            queryPlaceholder="Filter by customer name or transactio id"
                            queryValue={queryValue}
                            filters={filters}
                            appliedFilters={appliedFilters}
                            onQueryChange={handleQueryValueChange}
                            onQueryClear={handleQueryValueRemove}
                            onClearAll={handleClearAll}
                        ></Filters>
                    }
                    items={[
                        {
                            id: 341,
                            url: "customers/341",
                            name: "Mae Jemison",
                            location: "Decatur, USA",
                        },
                        {
                            id: 256,
                            url: "customers/256",
                            name: "Ellen Ochoa",
                            location: "Los Angeles, USA",
                        },
                        {
                            id: 256,
                            url: "customers/256",
                            name: "Ellen Ochoa",
                            location: "Los Angeles, USA",
                        },
                    ]}
                    renderItem={(item) => {
                        const { id, url, name, location } = item;
                        const media = (
                            <Avatar customer size="medium" name={name} />
                        );

                        return (
                            <ResourceList.Item
                                id={id}
                                url={url}
                                media={media}
                                accessibilityLabel={`View details for ${name}`}
                            >
                                <h3>
                                    <Text as="span" fontWeight="semibold">
                                        {name}
                                    </Text>
                                </h3>
                                <div>{location}</div>
                            </ResourceList.Item>
                        );
                    }}
                />
            </LegacyCard>
        </Page>
    );
}

export default memo(Activity);
