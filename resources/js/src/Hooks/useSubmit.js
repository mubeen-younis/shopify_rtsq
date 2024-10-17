import { useCallback } from "react";
import { useSelector } from "react-redux";
import { capitalizeString } from "../utils/helper";

const useSubmit = () => {
    const { providerRoute, shopOrigin } = useSelector((state) => state.app);

    const handleSubmit = useCallback(
        (connection_settings, testType) => {
            //For Saving Form validation
            if (
                (connection_settings["nickname"] == "" ||
                    connection_settings["nickname"] == null) &&
                testType != 1
            ) {
                return {
                    settings: connection_settings,
                    error: true,
                    message: "Nickname is required.",
                };
            }

            if (testType == 1) {
                const keys = Object.keys(connection_settings);

                for (const key of keys) {
                    let field = key,
                        str = "";

                    if (
                        connection_settings[key] &&
                        typeof connection_settings[key] === "object" &&
                        Object.values(connection_settings[key]).includes("")
                    ) {
                        str =
                            key === "billing_address"
                                ? "Billing address"
                                : "Physical address";

                        return {
                            settings: connection_settings,
                            error: true,
                            message: str + " is required.",
                        };
                    }

                    if (
                        (connection_settings[key] === null ||
                            connection_settings[key] === "") &&
                        key !== "third_party_account_number" &&
                        key !== "hub_id" &&
                        key !== "client_secret" &&
                        key !== "randl_account_number" &&
                        key !== "odfl_post_code" &&
                        key !== "uniship_username" &&
                        key !== "uniship_password"
                    ) {
                        if (field.toLowerCase().includes("api")) {
                            str = field =
                                "API " + field.toLowerCase().substring(3);
                        }

                        if (field.toLowerCase().includes("id")) {
                            str = field =
                                field
                                    .toLowerCase()
                                    .substring(0, field.indexOf("_") + 1) +
                                " ID";
                        }

                        if (field.indexOf("_") > 0) {
                            field = field.split("_");
                            str = capitalizeString(field[0]);
                            field.shift();

                            for (const f of field) str += " " + f;
                        } else if (!field.toLowerCase().includes("api"))
                            str = capitalizeString(field);

                        // Removes nickname required in case of test connection
                        if (str == "Nickname" && testType == 1) {
                            continue;
                        }
                        if (str.toLowerCase().replace(/ /g, "") == "upsid") {
                            str = "Client ID";
                        }

                        if (
                            str.toLowerCase().replace(/ /g, "") ==
                            "upsclientsecret"
                        ) {
                            str = "Client secret";
                        }

                        if (
                            str.toLowerCase().replace(/ /g, "") ==
                            "upsaccountnumber"
                        ) {
                            str = "Account number";
                        }

                        // For WWEX Group Small Package and LTL
                        if (
                            str.toLowerCase().replace(/ /g, "") ==
                                "unishipclientsecret" ||
                            str.toLowerCase().replace(/ /g, "") ==
                                "wwexclientsecret"
                        ) {
                            str = "Client secret";
                        }

                        // For QuickTransfer
                        if (
                            str.toLowerCase().replace(/ /g, "") ==
                            "quicktransferauthkey"
                        ) {
                            str = "Authentication key";
                        }

                        // For FedeX NEW API
                        if (
                            str.toLowerCase().replace(/ /g, "") ==
                            "fedexauthkey"
                        ) {
                            str = "API key";
                        }
                        if (
                            str.toLowerCase().replace(/ /g, "") ==
                            "fedexsecretkey"
                        ) {
                            str = "Secret key";
                        }

                        return {
                            settings: connection_settings,
                            error: true,
                            message: str + " is required.",
                        };
                    }
                }
            }

            let settings = {
                ...connection_settings,
                store_url: shopOrigin,
            };

            if (testType === 1) {
                delete settings?.installed_provider_id;
                settings = { ...settings, testType };
            }

            if (testType === null) {
                settings.provider_id = providerRoute.id;

                if (providerRoute?.installed_provider_id) {
                    settings.installed_provider_id =
                        providerRoute.installed_provider_id;
                    settings.action = "edit_provider";
                }
            }

            return {
                settings,
                error: false,
            };
        },
        [
            capitalizeString,
            providerRoute.id,
            providerRoute.installed_provider_id,
            shopOrigin,
        ]
    );

    // const handleSubmit = useCallback(
    //     (connection_settings, testType) => {
    //         const keys = Object.keys(connection_settings);

    //         for (const key of keys) {
    //             let field = key,
    //                 str = "";

    //             if (
    //                 connection_settings[key] &&
    //                 typeof connection_settings[key] === "object" &&
    //                 Object.values(connection_settings[key]).includes("")
    //             ) {
    //                 str =
    //                     key === "billing_address"
    //                         ? "Billing address"
    //                         : "Physical address";

    //                 return {
    //                     settings: connection_settings,
    //                     error: true,
    //                     message: str + " is required.",
    //                 };
    //             }

    //             if (
    //                 (connection_settings[key] === null ||
    //                     connection_settings[key] === "") &&
    //                 key !== "third_party_account_number" &&
    //                 key !== "hub_id" &&
    //                 key !== "client_secret" &&
    //                 key !== "randl_account_number" &&
    //                 key !== "odfl_post_code" &&
    //                 key !== "uniship_username" &&
    //                 key !== "uniship_password"
    //             ) {
    //                 if (field.toLowerCase().includes("api")) {
    //                     str = field = "API " + field.toLowerCase().substring(3);
    //                 }

    //                 if (field.toLowerCase().includes("id")) {
    //                     str = field =
    //                         field
    //                             .toLowerCase()
    //                             .substring(0, field.indexOf("_") + 1) + " ID";
    //                 }

    //                 if (field.indexOf("_") > 0) {
    //                     field = field.split("_");
    //                     str = capitalizeString(field[0]);
    //                     field.shift();

    //                     for (const f of field) str += " " + f;
    //                 } else if (!field.toLowerCase().includes("api"))
    //                     str = capitalizeString(field);

    //                 // Removes nickname required in case of test connection
    //                 if (str == "Nickname" && testType == 1) {
    //                     continue;
    //                 }
    //                 if (str.toLowerCase().replace(/ /g, "") == "upsid") {
    //                     str = "Client ID";
    //                 }

    //                 if (
    //                     str.toLowerCase().replace(/ /g, "") == "upsclientsecret"
    //                 ) {
    //                     str = "Client secret";
    //                 }

    //                 if (
    //                     str.toLowerCase().replace(/ /g, "") ==
    //                     "upsaccountnumber"
    //                 ) {
    //                     str = "Account number";
    //                 }

    //                 // For WWEX Group Small Package and LTL
    //                 if (
    //                     str.toLowerCase().replace(/ /g, "") ==
    //                         "unishipclientsecret" ||
    //                     str.toLowerCase().replace(/ /g, "") ==
    //                         "wwexclientsecret"
    //                 ) {
    //                     str = "Client secret";
    //                 }

    //                 // For QuickTransfer
    //                 if (
    //                     str.toLowerCase().replace(/ /g, "") ==
    //                     "quicktransferauthkey"
    //                 ) {
    //                     str = "Authentication key";
    //                 }

    //                 // For FedeX NEW API
    //                 if (str.toLowerCase().replace(/ /g, "") == "fedexauthkey") {
    //                     str = "API key";
    //                 }
    //                 if (
    //                     str.toLowerCase().replace(/ /g, "") == "fedexsecretkey"
    //                 ) {
    //                     str = "Secret key";
    //                 }

    //                 return {
    //                     settings: connection_settings,
    //                     error: true,
    //                     message: str + " is required.",
    //                 };
    //             }
    //         }

    //         let settings = {
    //             ...connection_settings,
    //             store_url: shopOrigin,
    //         };

    //         if (testType === 1) {
    //             delete settings?.installed_provider_id;
    //             settings = { ...settings, testType };
    //         }

    //         if (testType === null) {
    //             settings.provider_id = providerRoute.id;

    //             if (providerRoute?.installed_provider_id) {
    //                 settings.installed_provider_id =
    //                     providerRoute.installed_provider_id;
    //                 settings.action = "edit_provider";
    //             }
    //         }

    //         return {
    //             settings,
    //             error: false,
    //         };
    //     },
    //     [
    //         capitalizeString,
    //         providerRoute.id,
    //         providerRoute.installed_provider_id,
    //         shopOrigin,
    //     ]
    // );

    return handleSubmit;
};

export default useSubmit;
