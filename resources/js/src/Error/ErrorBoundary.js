import React from "react";
import { Page, Card, DisplayText } from "@shopify/polaris";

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
                    <Card sectioned>
                        <div style={{ textAlign: "center" }}>
                            <DisplayText size="medium">
                                Something went wrong.
                            </DisplayText>
                        </div>
                    </Card>
                </Page>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
