import Service from "./Service";

const usps = "USPS ",
    services = [
        // {
        // 	label: usps + 'First Class Mail',
        // 	index: 'First_Class_Mail',
        // 	markup: 'First_Class_Mail_mark',
        // },
        {
            label: usps + "Priority Mail Express",
            index: "Priority_Mail_Express",
            markup: "Priority_Mail_Express_mark",
        },
        {
            label: usps + "Priority Mail",
            index: "Priority_Mail",
            markup: "Priority_Mail_mark",
        },
        {
            label: usps + "Priority Mail Flat Rate*",
            index: "Priority_Mail_Flat_Rate",
            markup: "Priority_Mail_Flat_Rate_mark",
        },
        {
            label: usps + "Ground Advantage",
            index: "Retail_Ground",
            markup: "Retail_Ground_mark",
        },
    ];

const DomesticServices = ({ state, setQuoteSettingsState }) => (
    <Service
        state={state}
        setQuoteSettingsState={setQuoteSettingsState}
        service_type="Domestic"
        services={services}
        selectAll="domestic_select_all"
        selectAllText="All Domestic Service Levels"
    />
);

export default DomesticServices;
