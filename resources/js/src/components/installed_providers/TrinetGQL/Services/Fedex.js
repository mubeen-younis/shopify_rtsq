import Service from "./Service";
//import { prefix } from "../QuoteSettings";

const prefix = "trinet_";
const services = [
    {
        label: "FedEx Ground",
        index: "FEDEX_GROUND",
        markup: prefix + "FEDEX_GROUND_mark",
    },
    {
        label: "FedEx Ground Home Delivery",
        index: "GROUND_HOME_DELIVERY",
        markup: prefix + "GROUND_HOME_DELIVERY_mark",
    },
    {
        label: "FedEx First Overnight",
        index: "FIRST_OVERNIGHT",
        markup: prefix + "FIRST_OVERNIGHT_mark",
    },
    {
        label: "FedEx Priority Overnight",
        index: "PRIORITY_OVERNIGHT",
        markup: prefix + "PRIORITY_OVERNIGHT_mark",
    },
    {
        label: "FedEx Standard Overnight",
        index: "STANDARD_OVERNIGHT",
        markup: prefix + "STANDARD_OVERNIGHT_mark",
    },
    {
        label: "FedEx 2 Day AM",
        index: "FEDEX_2_DAY_AM",
        markup: prefix + "FEDEX_2_DAY_AM_mark",
    },
    {
        label: "FedEx 2 Day",
        index: "FEDEX_2_DAY",
        markup: prefix + "FEDEX_2_DAY_mark",
    },
    {
        label: "FedEx Express Saver",
        index: "FEDEX_EXPRESS_SAVER",
        markup: prefix + "FEDEX_EXPRESS_SAVER_mark",
    },
    {
        label: "FedEx International Priority",
        index: "INTERNATIONAL_PRIORITY",
        markup: prefix + "INTERNATIONAL_PRIORITY_mark",
    },
    {
        label: "FedEx International Economy",
        index: "INTERNATIONAL_ECONOMY",
        markup: prefix + "INTERNATIONAL_ECONOMY_mark",
    },
];

const Fedex = ({ state, setQuoteSettingsState }) => (
    <Service
        services={services}
        service_type="FedEx"
        selectAll="fedex_select_all"
        state={state}
        setQuoteSettingsState={setQuoteSettingsState}
        selectAllText="Select all"
        showTitle={true}
    />
);

export default Fedex;
