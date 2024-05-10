import types from "../redux/types";

const initialState = {
    pallets: null,
    palletSettings: null,
    productPallets: null,
    boxesType: null,
    boxSizeInfo: {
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
                boxesType: action.payload.boxes_type,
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
                boxSizeInfo: action.payload,
            };
        }

        case types.UPDATE_PALLET: {
            const { id, type, box_size } = action.payload;

            return {
                ...state,
                [type]: state[type].map((bs) =>
                    bs.uuid === id ? box_size : bs
                ),
            };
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
