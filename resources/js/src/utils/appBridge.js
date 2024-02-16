import createApp from "@shopify/app-bridge";
import { Redirect } from "@shopify/app-bridge/actions";

export function appBridgeRedirect(
    params,
    action,
    url,
    newContext = false,
    inApp = false
) {
    const options = {
        apiKey: `${process.env.MIX_REACT_APP_SHOPIFY_API_KEY}`,
        shopOrigin: params?.shop,
    };

    if (params.host) {
        options["host"] = params.host;
    }

    console.log("options", options);

    const app = createApp(options);

    const redirect = Redirect.create(app);
    if (inApp) {
        console.log("reds", redirect);
        redirect.dispatch(Redirect.Action.APP, url);
    } else {
        redirect.dispatch(Redirect.Action[action], {
            url,
            newContext: newContext,
        });
    }
}
