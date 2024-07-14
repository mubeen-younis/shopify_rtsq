import { Fragment, useCallback, useRef, memo } from "react";
import createApp from "@shopify/app-bridge";
import { Redirect } from "@shopify/app-bridge/actions";

const InstallApp = () => {
    // ref hook
    const shopOriginRef = useRef();

    const installApp = useCallback((e) => {
        e.preventDefault();

        const apiKey = `${process.env.MIX_REACT_APP_SHOPIFY_API_KEY}`,
            shopOrigin = shopOriginRef.current.value;
        const permissionUrl = `https://${shopOrigin}/admin/oauth/authorize?client_id=${apiKey}&scope=${process.env.MIX_REACT_APP_SHOPIFY_SCOPES}&redirect_uri=${process.env.MIX_REACT_APP_SHOPIFY_REDIRECT_URI}`;

        if (window.top === window.self) {
            window.location.assign(permissionUrl);
        } else {
            const app = createApp({
                apiKey,
                shopOrigin,
            });

            Redirect.create(app).dispatch(
                Redirect.Action.REMOTE,
                permissionUrl
            );
        }
    }, []);

    return (
        <Fragment>
            <div className="Polaris-Page Polaris-Page--narrowWidth">
                <div className="Polaris-Page-Header Polaris-Page-Header--hasNavigation">
                    <div className="Polaris-Page-Header__MainContent">
                        <div className="Polaris-Page-Header__TitleActionMenuWrapper">
                            <div className="Polaris-Page-Header__TitleWrapper">
                                <div>
                                    <div className="Polaris-Header-Title__TitleAndSubtitleWrapper">
                                        <div className="Polaris-Header-Title">
                                            <h1 className="Polaris-DisplayText Polaris-DisplayText--sizeLarge">
                                                <span className="Polaris-TextStyle--variationStrong">
                                                    Install Real Time Shipping
                                                    Quotes
                                                </span>
                                            </h1>
                                        </div>
                                        <div className="Polaris-Header-Title__SubTitle">
                                            <p>by Eniture Technology</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="Polaris-Page__Content">
                    <form onSubmit={installApp}>
                        <div className="Polaris-Card">
                            <div className="Polaris-Card__Header">
                                <div className="Polaris-LegacyStack Polaris-LegacyStack--alignmentBaseline">
                                    <div className="Polaris-Stack__Item Polaris-Stack__Item--fill">
                                        <h2 className="Polaris-Heading">
                                            Installation
                                        </h2>
                                    </div>

                                    <div className="Polaris-Stack__Item">
                                        <div className="Polaris-ButtonGroup">
                                            <div className="Polaris-ButtonGroup__Item Polaris-ButtonGroup__Item--plain">
                                                <button
                                                    type="button"
                                                    className="Polaris-Button Polaris-Button--plain"
                                                    onClick={() =>
                                                        window.open(
                                                            "https://app.shopify.com/services/partners/api_clients/test_shops"
                                                        )
                                                    }
                                                >
                                                    <span className="Polaris-Button__Content">
                                                        <span className="Polaris-Button__Text">
                                                            Create a test shop
                                                        </span>
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="Polaris-Card__Section">
                                <div className="Polaris-FormLayout">
                                    <div className="Polaris-FormLayout__Item">
                                        <div className="">
                                            <div className="Polaris-Labelled__LabelWrapper">
                                                <div className="Polaris-Label">
                                                    <label
                                                        id="PolarisTextField2Label"
                                                        htmlFor="PolarisTextField2"
                                                        className="Polaris-Label__Text"
                                                    >
                                                        Store URL
                                                    </label>
                                                </div>
                                            </div>
                                            <div className="Polaris-Connected">
                                                <div className="Polaris-Connected__Item Polaris-Connected__Item--primary">
                                                    <div className="Polaris-TextField">
                                                        <input
                                                            id="shop"
                                                            name="shop"
                                                            size="45"
                                                            className="Polaris-TextField__Input"
                                                            type="text"
                                                            aria-describedby="shopHelpText"
                                                            aria-labelledby="shopLabel"
                                                            aria-invalid="false"
                                                            aria-multiline="false"
                                                            ref={shopOriginRef}
                                                        />
                                                        <div className="Polaris-TextField__Backdrop"></div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div
                                                className="Polaris-Labelled__HelpText"
                                                id="shopHelpText"
                                            >
                                                <span>
                                                    The URL of the Shop (enter
                                                    it exactly like this:
                                                    myshop.myshopify.com)
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="Polaris-Card__Footer">
                                <div className="Polaris-ButtonGroup">
                                    <div className="Polaris-ButtonGroup__Item">
                                        <button
                                            type="submit"
                                            className="Polaris-Button Polaris-Button--primary"
                                        >
                                            <span className="Polaris-Button__Content">
                                                <span className="Polaris-Button__Text">
                                                    Install
                                                </span>
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </Fragment>
    );
};

export default memo(InstallApp);
