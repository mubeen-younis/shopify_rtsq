"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["resources_js_src_components_Pages_UserGuide_js"],{

/***/ "./resources/js/src/components/Pages/UserGuide.js":
/*!********************************************************!*\
  !*** ./resources/js/src/components/Pages/UserGuide.js ***!
  \********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/build/esm/components/Page/Page.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/build/esm/components/Card/Card.js");
/* harmony import */ var _utils_appBridge__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../utils/appBridge */ "./resources/js/src/utils/appBridge.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");




var UserGuide = function UserGuide() {
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    shopOrigin = _useSelector.shopOrigin,
    host = _useSelector.host;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Page, {
    title: "User Guide",
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Card, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("p", {
        children: ["The User Guide for this application is maintained on the publisher's website. To view it click", " ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("span", {
          className: "link-like",
          rel: "noreferrer",
          href: "javascript:void(0)",
          onClick: function onClick() {
            return (0,_utils_appBridge__WEBPACK_IMPORTED_MODULE_0__.appBridgeRedirect)({
              shop: shopOrigin,
              host: host
            }, "REMOTE", "https://eniture.com/shopify-real-time-shipping-quotes-2/", true);
          },
          children: "here"
        }), " ", "or paste the following link into your browser."]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("br", {}), "https://eniture.com/shopify-real-time-shipping-quotes-2/"]
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (UserGuide);

/***/ })

}]);