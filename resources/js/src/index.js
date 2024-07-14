import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Switch, Route } from "react-router-dom";
import axios from "axios";
import { AppProvider } from "@shopify/polaris";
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

// Styles
import "@shopify/polaris/build/esm/styles.css";
import "./styles/App.css";
import "./styles/bootstrap.css";
import "./styles/responsive.css";
import "./styles/index.css";
import AppLogs from "./components/Pages/AppLogs";

axios.defaults.baseURL = `${process.env.MIX_REACT_APP_SHOPIFY_API_URL}`;

const params = qs.parse(window.location.search),
    instance = attachBearerHeader(params);

const container = document.getElementById("app");
const root = createRoot(container);

root.render(
    <React.StrictMode>
        <BrowserRouter>
            <Provider store={store}>
                <AppProvider i18n={translation} linkComponent={Link}>
                    <ErrorBoundary>
                        <Switch>
                            <Route exact path="/install" component={Install} />
                            <Route exact path="/app_logs" component={AppLogs} />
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
                            <Route
                                exact
                                path="/layout"
                                component={TestLayout}
                            />
                            <Route
                                exact
                                path="/packaging_detail"
                                component={BoxPackaging}
                            />
                            <Route path="/">
                                <App />
                            </Route>
                        </Switch>
                    </ErrorBoundary>
                </AppProvider>
            </Provider>
        </BrowserRouter>
    </React.StrictMode>
);

export default instance;
