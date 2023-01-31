import Service from "./Service";

const canada = "CANADA ",
    prefix = "canada_",
    services = [
        {
            label: "Xpresspost International",
            index: prefix + "xpresspost_international",
            markup: prefix + "xpresspost_international_mark",
        },
        {
            label: "International Parcel Air",
            index: prefix + "international_parcel_air",
            markup: prefix + "international_parcel_air_mark",
        },
        {
            label: "International Parcel Surface",
            index: prefix + "international_parcel_surface",
            markup: prefix + "international_parcel_surface_mark",
        },
        {
            label: "Priority Worldwide Envelope Int’l",
            index: prefix + "priority_worldwide_envelope_int",
            markup: prefix + "priority_worldwide_envelope_int_mark",
        },
        {
            label: "Priority Worldwide pak Int’l",
            index: prefix + "priority_worldwide_pak_int",
            markup: prefix + "priority_worldwide_pak_int_mark",
        },
        {
            label: "Priority Worldwide parcel Int’l",
            index: prefix + "priority_worldwide_parcel_int",
            markup: prefix + "priority_worldwide_parcel_int_mark",
        },
        {
            label: "Small Packet International Air",
            index: prefix + "small_packet_international_air",
            markup: prefix + "small_packet_international_air_mark",
        },
        {
            label: "Small Packet International Surface",
            index: prefix + "small_packet_international_surface",
            markup: prefix + "small_packet_international_surface_mark",
        },
        {
            label: "Tracked Packet – International",
            index: prefix + "tracked_packet_international",
            markup: prefix + "tracked_packet_international_mark",
        },
    ];

const InternationalServices = ({ state, setQuoteSettingsState }) => (
    <Service
        state={state}
        setQuoteSettingsState={setQuoteSettingsState}
        selectAll="international_select_all"
        service_type="International"
        services={services}
        selectAllText="Select all"
        showTitle={true}
    />
);

export default InternationalServices;
