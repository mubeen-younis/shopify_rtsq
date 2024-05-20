import types from "../redux/types";

const initialState = {
    boxSizeBoxes: null,
    boxSizeSettings: null,
    productBoxes: null,
    boxesType: null,
    boxSizeInfo: {
        id: null,
        type: "",
    },
    boxSizeStatus: false,
};

const reducer = (state = initialState, action) => {
    switch (action.type) {
        case types.GET_BOX_SIZES: {
            return {
                ...state,
                boxSizeSettings: action.payload.sbs_details,
                boxSizeBoxes: action.payload.boxes,
                productBoxes: action.payload.productBoxes,
                boxesType: action.payload.boxes_type,
            };
        }

        case types.SAVE_BOX_SIZES_SETTINGS: {
            return {
                ...state,
                boxSizeSettings: action.payload,
            };
        }

        case types.ADD_BOX_SIZE: {
            return {
                ...state,
                boxSizeBoxes: [...state.boxSizeBoxes, action.payload],
            };
        }

        case types.SET_BOX_SIZE_ID: {
            return {
                ...state,
                boxSizeInfo: action.payload,
            };
        }

        case types.ADD_PRODUCT_BOX_SIZE: {
            return {
                ...state,
                productBoxes: state.productBoxes.map((pb) =>
                    pb.product_id === action.payload.product_id
                        ? {
                              ...pb,
                              boxes: [...pb.boxes, action.payload.box_size],
                          }
                        : pb
                ),
            };
        }

        case types.UPDATE_BOX_SIZE: {
            const { id, type, product_id, box_size } = action.payload;

            if (type === "boxSizeBoxes") {
                return {
                    ...state,
                    [type]: state[type].map((bs) =>
                        bs.uuid === id ? box_size : bs
                    ),
                };
            } else {
                return {
                    ...state,
                    productBoxes: state.productBoxes.map((pb) =>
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

        case types.REMOVE_BOX_SIZE: {
            const { id, type } = action.payload;

            if (type === "boxSizeBoxes") {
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

        case types.TOGGLE_BOX_SIZE_AVAILABILITY: {
            return {
                ...state,
                boxSizeBoxes: state.boxSizeBoxes.map((bs) =>
                    bs.uuid === action.payload.id
                        ? { ...bs, available: action.payload.available }
                        : bs
                ),
            };
        }

        case types.TOGGLE_BOX_SIZE_STATUS: {
            return {
                ...state,
                boxSizeStatus: action.payload,
            };
        }

        default:
            return state;
    }
};

export default reducer;
