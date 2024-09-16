import {
    Layout,
    SkeletonBodyText,
    SkeletonText,
    SkeletonPage,
    Card,
    BlockStack,
} from "@shopify/polaris";


const PageSkeleton = ({ children, small = false }) => (
    <SkeletonPage primaryAction secondaryActions={2}>
        {children ?? null}
        <Layout>
            <Layout.Section>
                <Card sectioned>
                    <SkeletonBodyText />
                </Card>
                <Card sectioned>
                    <BlockStack>
                        <SkeletonBodyText size="small" />
                        <SkeletonBodyText />
                    </BlockStack>
                </Card>
                <Card sectioned>
                    <BlockStack>
                        <SkeletonBodyText size="small" />
                        <SkeletonBodyText />
                    </BlockStack>
                </Card>
            </Layout.Section>
            {!small && (
                <Layout.Section secondary>
                            <BlockStack>
                                <SkeletonBodyText size="small" />
                                <SkeletonBodyText lines={2} />
                            </BlockStack>
                        <Card>
                            <SkeletonBodyText lines={1} />
                    </Card>
                </Layout.Section>
            )}
        </Layout>
    </SkeletonPage>
);

export default PageSkeleton;
