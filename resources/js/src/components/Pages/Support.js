import { memo, useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import "@shopify/polaris/build/esm/styles.css";
import {
    Page,
    LegacyCard,
    CalloutCard,
    FormLayout,
    TextField,
    Button,
    Form,
} from "@shopify/polaris";
import axios from "../../index";
import { dispatchAlert } from "../../Actions/Locations";
import { Redirect } from "@shopify/app-bridge/actions";
import { useAppBridge } from "@shopify/app-bridge-react";
import { appBridgeRedirect } from "../../utils/appBridge";

const initialState = {
    first_name: "",
    last_name: "",
    request: "",
    email: "",
};

function Support() {
    const [mailInfo, setMailInfo] = useState(initialState);
    const { shopOrigin, alertMessageType, host } = useSelector(
        (state) => state.app
    );
    const dispatch = useDispatch();

    const redirectWithAppBridge = (url) => {
        appBridgeRedirect({ shop: shopOrigin, host }, "REMOTE", url, true);
    };

    const onChange = useCallback((name, val) => {
        setMailInfo((prevInfo) => ({
            ...prevInfo,
            [name]: val,
        }));
    }, []);

    const sendSupportMail = useCallback(async () => {
        try {
            dispatch(dispatchAlert(false, "", "loading"));

            const { data } = await axios.post("send_support_mail", {
                ...mailInfo,
                store_url: shopOrigin,
            });

            if (!data.error) {
                setMailInfo(initialState);
            }

            dispatch(
                dispatchAlert(
                    true,
                    data.message,
                    data.error ? "error" : "success"
                )
            );
        } catch (error) {
            dispatch(dispatchAlert(false, null, null));
        }
    }, [dispatch, mailInfo, shopOrigin]);

    return (
        <Page title="Support">
            <div className={"row"}>
                <div className={"col-xl-8"}>
                    <CalloutCard
                        title="Help center"
                        primaryAction={{
                            content: "Go to help center",
                            //url: "https://support.eniture.com/",
                            external: true,
                            onAction: () => {
                                redirectWithAppBridge(
                                    "https://support.eniture.com/"
                                );
                            },
                        }}
                    ></CalloutCard>
                    <CalloutCard
                        title="Live support"
                        primaryAction={{
                            content: "404-369-0680x2",
                        }}
                    ></CalloutCard>
                    <LegacyCard sectioned title="Email support">
                        <Form noValidate onSubmit={sendSupportMail}>
                            <FormLayout>
                                <FormLayout.Group>
                                    <TextField
                                        label="First Name"
                                        type="text"
                                        required
                                        requiredIndicator
                                        value={mailInfo.first_name}
                                        onChange={(val) =>
                                            onChange("first_name", val)
                                        }
                                    />
                                    <TextField
                                        label="Last Name"
                                        type="text"
                                        required
                                        requiredIndicator
                                        value={mailInfo.last_name}
                                        onChange={(val) =>
                                            onChange("last_name", val)
                                        }
                                    />
                                    <TextField
                                        label="Email"
                                        type="email"
                                        required
                                        requiredIndicator
                                        value={mailInfo.email}
                                        onChange={(val) =>
                                            onChange("email", val)
                                        }
                                    />
                                </FormLayout.Group>
                                <FormLayout.Group>
                                    <TextField
                                        label="Support Request"
                                        type="textarea"
                                        multiline={8}
                                        required
                                        requiredIndicator
                                        value={mailInfo.request}
                                        onChange={(val) =>
                                            onChange("request", val)
                                        }
                                    />
                                </FormLayout.Group>
                                <FormLayout.Group>
                                    <Button
                                        submit
                                        primary
                                        disabled={Object.values(
                                            mailInfo
                                        ).includes("")}
                                        loading={alertMessageType === "loading"}
                                    >
                                        Submit
                                    </Button>
                                </FormLayout.Group>
                            </FormLayout>
                        </Form>
                    </LegacyCard>
                </div>
                <div className={"col-xl-4"}>
                    <LegacyCard title="Support hours">
                        <LegacyCard.Section>
                            <p>9am - 5pm EST</p>
                            <p className={"mb-3"}>Monday - Friday</p>
                            <p>
                                320 W. Lanier Avenue Suite 200, Fayetteville, GA
                                30214
                            </p>
                            <p>Phone: 404.369.0680</p>
                            <p>
                                Email:{" "}
                                <a href="mailto: info@eniture.com">
                                    info@eniture.com
                                </a>
                            </p>
                            <p>Web: eniture.com</p>
                        </LegacyCard.Section>
                        <LegacyCard.Section>
                            <Button
                                fullWidth
                                //url="https://eniture.com/eniture-technology-terms-of-use/"
                                onClick={() => {
                                    redirectWithAppBridge(
                                        "https://eniture.com/eniture-technology-terms-of-use/"
                                    );
                                }}
                                external
                            >
                                End user licenses agreement
                            </Button>
                        </LegacyCard.Section>
                    </LegacyCard>
                </div>
            </div>
        </Page>
    );
}
export default memo(Support);
