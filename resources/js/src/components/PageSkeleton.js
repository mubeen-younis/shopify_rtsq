import {
    Layout,
    SkeletonBodyText,
    SkeletonText,
    SkeletonPage,
    TextContainer,
    LegacyCard,
} from "@shopify/polaris";

const PageSkeleton = ({ children, small = false }) => (
    <SkeletonPage primaryAction secondaryActions={2}>
        {children ?? null}
        <Layout>
            <Layout.Section>
                <LegacyCard sectioned>
                    <SkeletonBodyText />
                </LegacyCard>
                <LegacyCard sectioned>
                    <TextContainer>
                        <SkeletonBodyText size="small" />
                        <SkeletonBodyText />
                    </TextContainer>
                </LegacyCard>
                <LegacyCard sectioned>
                    <TextContainer>
                        <SkeletonBodyText size="small" />
                        <SkeletonBodyText />
                    </TextContainer>
                </LegacyCard>
            </Layout.Section>
            {!small && (
                <Layout.Section secondary>
                    <LegacyCard>
                        <LegacyCard.Section>
                            <TextContainer>
                                <SkeletonBodyText size="small" />
                                <SkeletonBodyText lines={2} />
                            </TextContainer>
                        </LegacyCard.Section>
                        <LegacyCard.Section>
                            <SkeletonBodyText lines={1} />
                        </LegacyCard.Section>
                    </LegacyCard>
                </Layout.Section>
            )}
        </Layout>
    </SkeletonPage>
);

export default PageSkeleton;
