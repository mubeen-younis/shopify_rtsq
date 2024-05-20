import types from "../redux/types";

const initialState = {
    pallets: null,
    palletSettings: null,
    productPallets: null,
    palletsType: null,
    palletInfo: {
        id: null,
        type: "",
    },
    boxSizeStatus: false,
};

const palletsReducer = (state = initialState, action) => {
    switch (action.type) {
        case types.GET_PALLETS: {
            return {
                ...state,
                palletSettings: action.payload.sbs_details,
                pallets: action.payload.boxes,
                productPallets: action.payload.productBoxes,
                palletsType: action.payload.boxes_type,
            };
        }

        case types.SAVE_PALLET_SETTINGS: {
            return {
                ...state,
                palletSettings: action.payload,
            };
        }

        case types.ADD_PALLET: {
            return {
                ...state,
                pallets: [...state.pallets, action.payload],
            };
        }

        case types.SET_PALLET_ID: {
            return {
                ...state,
                palletInfo: action.payload,
            };
        }
        case types.ADD_PRODUCT_PALLET: {
            return {
                ...state,
                productPallets: state.productPallets.map((pb) =>
                    pb.product_id === action.payload.product_id
                        ? {
                              ...pb,
                              boxes: [...pb.boxes, action.payload.box_size],
                          }
                        : pb
                ),
            };
        }

        case types.UPDATE_PALLET: {
            const { id, type, product_id, box_size } = action.payload;

            if (type === "pallets") {
                return {
                    ...state,
                    [type]: state[type].map((bs) =>
                        bs.uuid === id ? box_size : bs
                    ),
                };
            } else {
                return {
                    ...state,
                    productPallets: state.productPallets.map((pb) =>
                        pb.product_id === product_id
                            ? {
                                  ...pb,
                                  boxes: pb.boxes.map((pb) =>
                                      pb.uuid === id ? box_size : pb
                                  ),
                              }
                            : pb
                    ),
                };
            }
        }

        case types.REMOVE_PALLET: {
            const { id, type } = action.payload;
            if (type === "pallets") {
                return {
                    ...state,
                    [type]: state[type].filter((bs) => bs.uuid !== id),
                };
            } else {
                return {
                    ...state,
                    [type]: state[type].map((pb) => ({
                        ...pb,
                        boxes: pb.boxes.filter((bs) => bs.uuid !== id),
                    })),
                };
            }
        }

        case types.TOGGLE_PALLET_AVAILABILITY: {
            return {
                ...state,
                pallets: state.pallets.map((bs) =>
                    bs.uuid === action.payload.id
                        ? { ...bs, available: action.payload.available }
                        : bs
                ),
            };
        }

        case types.TOGGLE_PALLET_STATUS: {
            return {
                ...state,
                boxSizeStatus: action.payload,
            };
        }

        default:
            return state;
    }
};

export default palletsReducer;
