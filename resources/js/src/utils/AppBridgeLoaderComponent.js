import { useAppBridge } from "@shopify/app-bridge-react";
import { useEffect } from "react";

function AppBridgeLoaderComponent() {
    const shopify = useAppBridge();

    useEffect(() => {
        shopify.loading(true);
        return () => {
            shopify.loading(false);
        };
    }, []);

    return null;
}

export default AppBridgeLoaderComponent;
