import createApp from "@shopify/app-bridge";
import { Redirect } from "@shopify/app-bridge/actions";

export function appBridgeRedirect(params, action, url, newContext = false) {
    const options = {
        apiKey: `${process.env.MIX_REACT_APP_SHOPIFY_API_KEY}`,
        shopOrigin: params?.shop,
    };

    if (params.host) {
        options["host"] = params.host;
    }

    console.log("eeelll", {
        url,
        newContext: newContext,
    });

    const app = createApp(options);

    console.log("eee", {
        url,
        newContext: newContext,
    });

    const redirect = Redirect.create(app);
    redirect.dispatch(Redirect.Action[action], {
        url,
        newContext: newContext,
    });
}
