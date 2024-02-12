import createApp from "@shopify/app-bridge";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";

function attachBearerHeader(params) {
    const instance = axios.create();
    if (typeof params.dev_mode === "undefined" || params?.dev_mode !== "on") {
        instance.interceptors.request.use(async (config) => {
            const app = createApp({
                apiKey: `${process.env.MIX_REACT_APP_SHOPIFY_API_KEY}`,
                shopOrigin: params.shop,
                host: params.host,
            });

            return getSessionToken(app)
                .then((token) => {
                    config.headers["Authorization"] = `Bearer ${token}`;
                    return config;
                })
                .catch((err) => console.error(err));
        });
    }
    return instance;
}

export default attachBearerHeader;
