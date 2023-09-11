import types from "../redux/types";

const initialState = {
    shippingRules: null,
    shippingRuleInfo: null,
};

const shippingRulesReducer = (state = initialState, action) => {
    switch (action.type) {
        case types.GET_SHIPPING_RULES: {
            return {
                ...state,
                shippingRules: action.payload.shippingRules,
            };
        }

        case types.SAVE_SHIPPING_RULES: {
            return {
                ...state,
                shippingRulesSettings: action.payload,
            };
        }

        case types.ADD_SHIPPING_RULE: {
            return {
                ...state,
                shippingRules: [...state.shippingRules, action.payload],
            };
        }

        case types.SET_SHIPPING_RULE_ID: {
            return {
                ...state,
                shippingRuleInfo: action.payload,
            };
        }

        case types.UPDATE_SHIPPING_RULE: {
            const { id, shipping_rule } = action.payload;
            console.log("state", state);
            return {
                ...state,
                shippingRules: state["shippingRules"].map((bs) =>
                    bs.uuid === id ? shipping_rule : bs
                ),
            };
        }

        case types.REMOVE_SHIPPING_RULE: {
            const { id } = action.payload;

            return {
                ...state,
                shippingRules: state["shippingRules"].filter(
                    (bs) => bs.uuid !== id
                ),
            };
        }

        case types.TOGGLE_SHIPPING_RULE_AVAILABILITY: {
            return {
                ...state,
                shippingRules: state.shippingRules.map((bs) =>
                    bs.uuid === action.payload.id
                        ? { ...bs, available: action.payload.available }
                        : bs
                ),
            };
        }

        default:
            return state;
    }
};

export default shippingRulesReducer;
