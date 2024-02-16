import React from "react";
import ReactDOM from "react-dom";
import { BrowserRouter, Switch, Route } from "react-router-dom";
import axios from "axios";
import { AppProvider } from "@shopify/polaris";
import { Provider as AppBridgeProvider } from "@shopify/app-bridge-react";
import translation from "@shopify/polaris/locales/en.json";
import { Provider } from "react-redux";
import qs from "query-string";

import store from "./redux/store";
import App from "./App";
import Link from "./utils/link";
import attachBearerHeader from "./utils/authToken";

import ErrorBoundary from "./Error/ErrorBoundary";
import Install from "./components/Pages/Install";
import OAuth from "./components/Pages/OAuth";
import ApproveCharge from "./components/Pages/ApproveCharge";
import ProductSettings from "./components/Product Settings/ProductSettings";
import OrderDetail from "./components/Order Detail/OrderDetail";
import BoxPackaging from "./components/BoxPackaging/BoxPackaging";
import TestLayout from "./components/TestLayout";

import "./styles/index.css";
import AppLogs from "./components/Pages/AppLogs";

axios.defaults.baseURL = `${process.env.MIX_REACT_APP_SHOPIFY_API_URL}`;

const params = qs.parse(window.location.search),
    instance = attachBearerHeader(params);
ReactDOM.render(
    <React.StrictMode>
        <BrowserRouter>
            <Provider store={store}>
                <AppProvider i18n={translation} linkComponent={Link}>
                    <ErrorBoundary>
                        <Switch>
                            <Route exact path="/install" component={Install} />
                            <Route exact path="/app_logs" component={AppLogs} />

                            <Route exact path="/oauth">
                                <AppBridgeProvider
                                    config={{
                                        apiKey: process.env
                                            .MIX_REACT_APP_SHOPIFY_API_KEY,
                                        shopOrigin: params.shop,
                                        host: window.btoa(
                                            params.shop + "/admin"
                                        ),
                                    }}
                                >
                                    <OAuth />
                                </AppBridgeProvider>
                            </Route>
                            <Route
                                exact
                                path="/approveCharge"
                                component={ApproveCharge}
                            />
                            <Route
                                exact
                                path="/product_detail"
                                component={ProductSettings}
                            />
                            <Route
                                exact
                                path="/order_detail"
                                component={OrderDetail}
                            />
                            <Route path="/layout" component={TestLayout} />
                            <Route
                                path="/packaging_detail"
                                component={BoxPackaging}
                            />

                            <Route path="/">
                                {Object.keys(params).length > 0 ? (
                                    <AppBridgeProvider
                                        config={{
                                            apiKey: process.env
                                                .MIX_REACT_APP_SHOPIFY_API_KEY,
                                            shopOrigin: params.shop,
                                            host: window.btoa(
                                                params.shop + "/admin"
                                            ),
                                        }}
                                    >
                                        <App />
                                    </AppBridgeProvider>
                                ) : (
                                    <App />
                                )}
                            </Route>
                        </Switch>
                    </ErrorBoundary>
                </AppProvider>
            </Provider>
        </BrowserRouter>
    </React.StrictMode>,
    document.getElementById("app")
);

export default instance;
