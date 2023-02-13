import Service from "./Service";
//import { prefix } from "../QuoteSettings";
const prefix = "trinet_";
const services = [
    {
        label: "Purolator Express 9 AM",
        index: "PUR_PurolatorExpress9AM",
        markup: prefix + "PUR_PurolatorExpress9AM_mark",
    },
    {
        label: "Purolator Express 10:30 AM",
        index: "PUR_PurolatorExpress10:30AM",
        markup: prefix + "PUR_PurolatorExpress10:30AM_mark",
    },
    {
        label: "Purolator Express",
        index: "PUR_PurolatorExpress",
        markup: prefix + "PUR_PurolatorExpress_mark",
    },
    {
        label: "Purolator Ground",
        index: "PUR_Ground",
        markup: prefix + "PUR_Ground_mark",
    },
];

const Purolator = ({ state, setQuoteSettingsState }) => (
    <Service
        services={services}
        service_type="Purolator"
        selectAll="purolator_select_all"
        state={state}
        setQuoteSettingsState={setQuoteSettingsState}
        selectAllText="Select all"
        showTitle={true}
    />
);

export default Purolator;
