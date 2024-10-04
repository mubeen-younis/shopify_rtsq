// import { useEffect, useState } from "react";
// import {
//     Page,
//     Spinner,
//     Layout,
//     Text,
//     List,
//     FormLayout,
//     EmptyState,
//     Card,
// } from "@shopify/polaris";
// import axios from "axios";
// import qs from "query-string";
// import { Redirect } from "@shopify/app-bridge/actions";
// import { createApp } from "@shopify/app-bridge";

// const OrderDetail = () => {
//     const [orderDetail, setOrderDetail] = useState(null);
//     const [error, setError] = useState({
//         text: "",
//         type: false,
//     });
//     const params = qs.parse(window.location.search);

//     useEffect(() => {
//         const fetchOrderDetail = async () => {
//             try {
//                 const { data } = await axios.get("/get_order_details", {
//                     params: {
//                         order_id: params.id,
//                         store_url: params.shop,
//                     },
//                 });

//                 if (!data?.error) {
//                     setOrderDetail(data.data);
//                 } else {
//                     setError({
//                         text: "No order details found against this order",
//                         type: true,
//                     });
//                 }
//             } catch (err) {
//                 setError({
//                     text: "No order details found against this order",
//                     type: true,
//                 });
//             }
//         };

//         fetchOrderDetail();
//     }, [error.type]);

//     const redirectBack = () => {
//         Redirect.create(
//             createApp({
//                 apiKey: `${process.env.MIX_REACT_APP_SHOPIFY_API_KEY}`,
//                 host: params.host,
//                 shopOrigin: params.shop,
//             })
//         ).dispatch(Redirect.Action.ADMIN_SECTION, {
//             name: Redirect.ResourceType.Order,
//             resource: {
//                 id: params.id,
//             },
//         });
//     };

//     return orderDetail ? (
//         <Page
//             title={orderDetail.order_name}
//             backAction={{
//                 content: "Order",
//                 onAction: () => {
//                     redirectBack();
//                 },
//             }}
//         >
//             <Layout.AnnotatedSection
//                 title="Shipping quote details"
//                 description="Shipping information"
//             >
//                 {orderDetail.shipments.map((shipment, index) => (
//                     <Card title={`Shipment ${index + 1}`}>
//                         <FormLayout>
//                             <Text variant="headingLg" as="p">
//                                 <Text
//                                     variant="headingLg"
//                                     as="p"
//                                     fontWeight="semibold"
//                                 >
//                                     {" "}
//                                     Service:{" "}
//                                     <p>Service 1</p>
//                                 </Text>
//                                 {shipment.service}
//                                 <p>Service 2</p>
//                                 <p></p>
//                             </Text>
//                         </FormLayout>

//                         <FormLayout>
//                             <br />
//                             <Text variant="headingLg" as="p">
//                                 <Text
//                                     variant="headingLg"
//                                     as="p"
//                                     fontWeight="semibold"
//                                 >
//                                     Origin:{" "}
//                                     <p>Origin 1</p>
//                                 </Text>
//                                 {shipment.origin?.slice(0, -1)}
//                                 <p>Origin 2</p>
//                             </Text>
//                         </FormLayout>

//                         {shipment.rating_method && (
//                             <>
//                                 <FormLayout>
//                                     <br />
//                                     <Text variant="headingLg" as="p">
//                                         <Text
//                                             variant="headingLg"
//                                             as="p"
//                                             fontWeight="semibold"
//                                         >
//                                             {" "}
//                                             Rating method:{" "}
//                                         </Text>
//                                         {shipment.rating_method.name}
//                                     </Text>
//                                 </FormLayout>

//                                 {shipment.rating_method.services && (
//                                     <FormLayout>
//                                         <Text variant="headingLg" as="p">
//                                             Services
//                                         </Text>

//                                         {shipment.rating_method.services.map(
//                                             (srvc) => (
//                                                 <List>
//                                                     <List.Item>
//                                                         {srvc.service_name} $
//                                                         {srvc.total_price}
//                                                     </List.Item>
//                                                 </List>
//                                             )
//                                         )}
//                                     </FormLayout>
//                                 )}
//                             </>
//                         )}

//                         {shipment.quote_ids && (
//                             <FormLayout>
//                                 <br />
//                                 <Text variant="headingLg" as="p">
//                                     <Text
//                                         variant="headingLg"
//                                         as="p"
//                                         fontWeight="semibold"
//                                     >
//                                         {" "}
//                                         Quote ID(s):{" "}
//                                     </Text>
//                                     {shipment.quote_ids}
//                                 </Text>
//                             </FormLayout>
//                         )}

//                         {shipment.accessorial && (
//                             <FormLayout>
//                                 <br />
//                                 <Text variant="headingLg" as="p">
//                                     <Text
//                                         variant="headingLg"
//                                         as="p"
//                                         fontWeight="semibold"
//                                     >
//                                         Accessorial
//                                     </Text>
//                                 </Text>
//                                 <List>
//                                     {shipment?.accessorial.map((item) => (
//                                         <List.Item>{item}</List.Item>
//                                     ))}
//                                 </List>
//                             </FormLayout>
//                         )}

//                         <FormLayout>
//                             <br />
//                             <Text variant="headingLg" as="p">
//                                 <Text
//                                     variant="headingLg"
//                                     as="p"
//                                     fontWeight="semibold"
//                                 >
//                                     Items
//                                 </Text>
//                             </Text>
//                             <List>
//                                 {shipment?.items.map((item) => (
//                                     <List.Item>{item}</List.Item>
//                                 ))}
//                             </List>
//                         </FormLayout>

//                         {shipment?.source && (
//                             <FormLayout>
//                                 <br />
//                                 <Text variant="headingLg" as="p">
//                                     <Text
//                                         variant="headingLg"
//                                         as="p"
//                                         fontWeight="semibold"
//                                     >
//                                         {" "}
//                                         Source :{" "}
//                                         <p>Source 1</p>
//                                     </Text>
//                                     {shipment?.source}
//                                     <p>Suorce 1</p>
//                                 </Text>
//                             </FormLayout>
//                         )}
//                     </Card>
//                 ))}
//             </Layout.AnnotatedSection>
//         </Page>
//     ) : (
//         <Page>
//             <Card>
//                 {error.type ? (
//                     <EmptyState heading={error.text}>
//                         {/* <p>{error.text}</p> */}
//                     </EmptyState>
//                 ) : (
//                     <div style={{ textAlign: "center" }}>
//                         <Spinner size="large" />
//                     </div>
//                 )}
//             </Card>
//         </Page>
//     );
// };

// export default OrderDetail;
