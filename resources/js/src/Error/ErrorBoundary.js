import React from "react";
import { Page, LegacyCard, Text } from "@shopify/polaris";

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
        };
    }

    static getDerivedStateFromError(error) {
        console.error(error);

        return {
            hasError: true,
            error,
        };
    }

    componentDidCatch(error, errorInfo) {
        console.error(error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <Page>
                    <LegacyCard sectioned>
                        <div style={{ textAlign: "center" }}>
                            <Text variant="headingXl" as="p">
                                Something went wrong.
                            </Text>
                        </div>
                    </LegacyCard>
                </Page>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
