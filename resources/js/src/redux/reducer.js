import types from "../redux/types";

const initialState = {
    token: null,
    isCarrierServiceRegistered: {
        status: false,
        loader: false,
    },
    host: null,
    shopOrigin: null,
    shopifyQueryParams: null,
    loading: false,
    error: false,
    plans: null,
    activePlan: null,
    providers: null,
    filteredProviders: null,
    installedProviders: null,
    filteredInstalledProviders: null,
    carriers: null,
    installedCarriers: null,
    connectionSettings: null,
    quoteSettings: null,
    providerRoute: null,
    provider_info: null,
    alertMessage: null,
    alertMessageType: null,
    showAlertMessage: false,
    saveType: null,
    //Inital state for Locations
    useLocationType: 1,
    warehouses: null,
    dropships: null,
    shopifyLocations: null,
    //------///////
    googleLocationResponse: null,
    productSettings: null,
    radSettings: null,
    locationId: null,
    csv_data: null,
    appStatus: {
        status: false,
        message: "",
    },
    modal: {
        open: false,
        type: "",
        id: null,
    },
    enitureAppsSync: false,
    storeOwnerInfo: null,
    truckloadSettings: {
        van: false,
        referigrated: false,
        flatbed: false,
    },
};

const reducer = (state = initialState, action) => {
    switch (action.type) {
        case types.SET_TOKEN: {
            return {
                ...state,
                token: action.payload,
            };
        }

        case types.REGISTER_CARRIER_SERVICE: {
            return {
                ...state,
                isCarrierServiceRegistered: {
                    status: action.payload?.status,
                    loader: action.payload?.loader || false,
                },
            };
        }

        case types.CSV_DOWNLOAD_LINK: {
            return {
                ...state,
                CSVDownloadLinkStatus: {
                    status: action.payload?.status,
                    loader: action.payload?.loader || false,
                },
            };
        }

        case types.ALERT_MESSAGE: {
            return {
                ...state,
                showAlertMessage: action.payload?.showAlertMessage,
                alertMessage: action.payload?.alertMessage,
                alertMessageType: action.payload?.alertMessageType,
                saveType: action.payload?.saveType ?? null,
            };
        }

        case types.SET_APP_STATUS: {
            return {
                ...state,
                appStatus: {
                    status: action.payload?.status,
                    message: action.payload?.message,
                },
            };
        }

        case types.SET_STORE_CREDENTIALS: {
            return {
                ...state,
                host: action?.payload?.host,
                shopOrigin: action?.payload?.shop,
                shopifyQueryParams: action?.payload,
            };
        }

        case types.GET_PLANS: {
            return {
                ...state,
                plans: action.payload?.allPlans,
                activePlan:
                    action.payload?.activePlan?.length === 0
                        ? null
                        : action.payload?.activePlan,
            };
        }

        case types.SET_LOADING: {
            return {
                ...state,
                loading: action.payload,
            };
        }

        case types.GET_PROVIDERS: {
            return {
                ...state,
                providers: action.payload,
            };
        }

        case types.GET_INSTALLED_PROVIDERS: {
            return {
                ...state,
                installedProviders: action.payload,
            };
        }

        case types.ADD_NEW_PROVIDER: {
            return {
                ...state,
                installedProviders: [
                    ...state.installedProviders,
                    action.payload,
                ],
            };
        }

        case types.UPDATE_PROVIDER_STATUS: {
            return {
                ...state,
                installedProviders: state.installedProviders.map((ip) =>
                    ip.uuid === action?.payload
                        ? { ...ip, status: ip.status === 0 ? 1 : 0 }
                        : ip
                ),
            };
        }

        case types.GET_PROVIDER_CONNECTION_SETTINGS: {
            return {
                ...state,
                connectionSettings: action.payload,
            };
        }

        case types.UPDATE_PROVIDER_CONNECTION_SETTINGS: {
            return {
                ...state,
                installedProviders: state.installedProviders.map((ip) =>
                    ip.uuid === action.payload?.uuid ? action.payload : ip
                ),
            };
        }

        case types.GET_PROVIDER_QUOTE_SETTINGS:
        case types.SET_PROVIDER_QUOTE_SETTINGS: {
            return {
                ...state,
                quoteSettings: action.payload,
            };
        }

        case types.SET_PROVIDER_ROUTE: {
            return {
                ...state,
                providerRoute: action.payload,
            };
        }

        case types.SET_PROVIDER_INFO: {
            return {
                ...state,
                provider_info: action.payload,
            };
        }

        case types.FILTER_INSTALLED_PROVIDERS: {
            if (action.payload.length > 0) {
                const searchString = new RegExp(action.payload, "gi");

                return {
                    ...state,
                    filteredInstalledProviders: state.installedProviders.filter(
                        (pvd) => pvd.nickname.match(searchString)
                    ),
                };
            } else {
                return {
                    ...state,
                    filteredInstalledProviders: null,
                };
            }
        }

        case types.FILTER_PROVIDERS: {
            if (action.payload.length > 0) {
                const searchString = new RegExp(action.payload, "gi");
                const filteredList = state.providers.filter(
                    (pvd) =>
                        pvd.name.match(searchString) ||
                        pvd.description.match(searchString)
                );

                return {
                    ...state,
                    filteredProviders:
                        filteredList.length > 0 ? filteredList : [],
                };
            } else {
                return {
                    ...state,
                    filteredProviders: null,
                };
            }
        }

        case types.GET_CARRIERS_AND_INSTALLED_CARRIERS: {
            return {
                ...state,
                carriers: action.payload.carriers,
                installedCarriers: action.payload.installed_carriers,
            };
        }

        case types.UPDATE_INSTALLED_CARRIERS: {
            return {
                ...state,
                installedCarriers: action.payload,
            };
        }

        case types.GET_GOOGLE_LOCATION_RESPONSE: {
            return {
                ...state,
                googleLocationResponse: action.payload,
            };
        }

        case types.GET_LOCATIONS: {
            return {
                ...state,
                useLocationType: action.payload?.use_location || 1,
                warehouses: action.payload?.warehouses,
                dropships: action.payload?.dropships,
                shopifyLocations: action.payload?.shopify_locations,
            };
        }

        case types.UPDATE_STORE_LOCATION_SETTING: {
            return {
                ...state,
                useLocationType: action.payload?.use_location || 1,
            };
        }

        case types.GET_SINGLE_LOCATION: {
            return {
                ...state,
            };
        }

        case types.SAVE_LOCATION: {
            const location = [...state.warehouses, ...state.dropships].filter(
                (loc) => loc?.uuid === action.payload?.id
            );

            if (location && location.length) {
                if (action.payload.location_type === 1) {
                    return {
                        ...state,
                        warehouses: state.warehouses.map((wh) =>
                            wh.uuid === action.payload.id ? action.payload : wh
                        ),
                    };
                } else if (action.payload.location_type === 2) {
                    return {
                        ...state,
                        dropships: state.dropships.map((ds) =>
                            ds.uuid === action.payload.id ? action.payload : ds
                        ),
                    };
                }
            } else {
                if (action.payload?.location_type === 1) {
                    return {
                        ...state,
                        warehouses: [...state.warehouses, action.payload],
                    };
                } else if (action.payload?.location_type === 2) {
                    return {
                        ...state,
                        dropships: [...state.dropships, action.payload],
                    };
                }
            }
            break;
        }

        case types.SET_LOCATION_ID: {
            return {
                ...state,
                locationId: action.payload,
            };
        }

        case types.DELETE_LOCATION: {
            return {
                ...state,
                warehouses: state.warehouses.filter(
                    (wh) => wh.uuid !== action.payload
                ),
                dropships: state.dropships.filter(
                    (wh) => wh.uuid !== action.payload
                ),
            };
        }

        case types.TOGGLE_MODAL: {
            return {
                ...state,
                modal: {
                    open: action.payload?.open ?? false,
                    type: action.payload?.type ?? null,
                    id: action.payload?.id ?? null,
                },
            };
        }

        case types.GET_PRODUCT_SETTINGS: {
            return {
                ...state,
                productSettings: action.payload,
            };
        }

        case types.GET_RAD_SETTINGS:
        case types.SET_RAD_SETTINGS: {
            return {
                ...state,
                radSettings: action.payload,
            };
        }

        case types.GET_CSV_DATA: {
            return {
                ...state,
                csv_data: action.payload,
            };
        }

        case types.SET_SYNC_PRODUCTS_STATUS: {
            return {
                ...state,
                enitureAppsSync: action.payload,
            };
        }

        case types.SET_STORE_OWNER_INFO: {
            return {
                ...state,
                storeOwnerInfo: action.payload,
            };
        }

        case types.SET_TRUCKLOAD_SETTINGS: {
            return {
                ...state,
                truckloadSettings: {
                    ...state.truckloadSettings,
                    [action.payload.type]: action.payload.value,
                },
            };
        }

        default:
            return state;
    }
};

export default reducer;
