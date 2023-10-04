import { combineReducers } from "redux";
import appReducer from "../redux/reducer";
import providerReducer from "../redux/providerReducer";
import boxSizesReducer from "../redux/boxSizesReducer";
import palletsReducer from "../redux/palletsReducer";
import shippingRulesReducer from "./shippingRulesReducer";

export default combineReducers({
    app: appReducer,
    provider: providerReducer,
    boxSizes: boxSizesReducer,
    pallets: palletsReducer,
    shippingRules: shippingRulesReducer,
});
