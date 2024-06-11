import { useEffect, useState } from "react";
import {
    Page,
    Card,
    Spinner,
    Layout,
    DisplayText,
    List,
    FormLayout,
    TextStyle,
    EmptyState,
} from "@shopify/polaris";
import axios from "axios";
import qs from "query-string";

const OrderDetail = () => {
    const [orderDetail, setOrderDetail] = useState(null);
    const [error, setError] = useState({
        text: "",
        type: false,
    });

    useEffect(() => {
        const params = qs.parse(window.location.search);

        const fetchOrderDetail = async () => {
            try {
                const { data } = await axios.get("/get_order_details", {
                    params: {
                        order_id: params.id,
                        store_url: params.shop,
                    },
                });

                if (!data?.error) {
                    setOrderDetail(data.data);
                } else {
                    setError({
                        text: "No order details found against this order",
                        type: true,
                    });
                }
            } catch (err) {
                setError({
                    text: "No order details found against this order",
                    type: true,
                });
            }
        };

        fetchOrderDetail();
    }, [error.type]);

    return orderDetail ? (
        <Page title={orderDetail.order_name}>
            <Card>
                <Layout.AnnotatedSection
                    title="Shipping quote details"
                    description="Shipping information"
                >
                    {orderDetail.shipments.map((shipment, index) => (
                        <Card.Section title={`Shipment ${index + 1}`}>
                            <FormLayout>
                                <DisplayText size="small">
                                    <TextStyle variation="strong">
                                        {" "}
                                        Service:{" "}
                                    </TextStyle>
                                    {shipment.service}
                                </DisplayText>
                            </FormLayout>

                            <FormLayout>
                                <br />
                                <DisplayText size="small">
                                    <TextStyle variation="strong">
                                        Origin:{" "}
                                    </TextStyle>
                                    {shipment.origin?.slice(0, -1)}
                                </DisplayText>
                            </FormLayout>

                            {shipment.rating_method && (
                                <>
                                    <FormLayout>
                                        <br />
                                        <DisplayText size="small">
                                            <TextStyle variation="strong">
                                                {" "}
                                                Rating method:{" "}
                                            </TextStyle>
                                            {shipment.rating_method.name}
                                        </DisplayText>
                                    </FormLayout>

                                    {shipment.rating_method.services && (
                                        <FormLayout>
                                            <DisplayText size="small">
                                                Services
                                            </DisplayText>

                                            {shipment.rating_method.services.map(
                                                (srvc) => (
                                                    <List>
                                                        <List.Item>
                                                            {srvc.service_name}{" "}
                                                            ${srvc.total_price}
                                                        </List.Item>
                                                    </List>
                                                )
                                            )}
                                        </FormLayout>
                                    )}
                                </>
                            )}

                            {shipment.quote_ids && (
                                <FormLayout>
                                    <br />
                                    <DisplayText size="small">
                                        <TextStyle variation="strong">
                                            {" "}
                                            Quote ID(s):{" "}
                                        </TextStyle>
                                        {shipment.quote_ids}
                                    </DisplayText>
                                </FormLayout>
                            )}

                            {shipment.accessorial && (
                                <FormLayout>
                                    <br />
                                    <DisplayText size="small">
                                        <TextStyle variation="strong">
                                            Accessorial
                                        </TextStyle>
                                    </DisplayText>
                                    <List>
                                        {shipment?.accessorial.map((item) => (
                                            <List.Item>{item}</List.Item>
                                        ))}
                                    </List>
                                </FormLayout>
                            )}

                            <FormLayout>
                                <br />
                                <DisplayText size="small">
                                    <TextStyle variation="strong">
                                        Items
                                    </TextStyle>
                                </DisplayText>
                                <List>
                                    {shipment?.items.map((item) => (
                                        <List.Item>{item}</List.Item>
                                    ))}
                                </List>
                            </FormLayout>

                            {shipment?.source && (
                                <FormLayout>
                                    <br />
                                    <DisplayText size="small">
                                        <TextStyle variation="strong">
                                            {" "}
                                            Source :{" "}
                                        </TextStyle>
                                        {shipment?.source}
                                    </DisplayText>
                                </FormLayout>
                            )}
                        </Card.Section>
                    ))}
                </Layout.AnnotatedSection>
            </Card>
        </Page>
    ) : (
        <Page>
            <Card>
                <Card.Section>
                    {error.type ? (
                        <EmptyState heading={error.text}>
                            {/* <p>{error.text}</p> */}
                        </EmptyState>
                    ) : (
                        <div style={{ textAlign: "center" }}>
                            <Spinner size="large" />
                        </div>
                    )}
                </Card.Section>
            </Card>
        </Page>
    );
};

export default OrderDetail;
