"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["resources_js_src_components_Carriers_js"],{

/***/ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/BulkActions.css.js":
/*!*******************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/BulkActions/BulkActions.css.js ***!
  \*******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ styles)
/* harmony export */ });
var styles = {
  "BulkActionsOuterLayout": "Polaris-BulkActions__BulkActionsOuterLayout",
  "BulkActionsSelectAllWrapper": "Polaris-BulkActions__BulkActionsSelectAllWrapper",
  "BulkActionsPromotedActionsWrapper": "Polaris-BulkActions__BulkActionsPromotedActionsWrapper",
  "BulkActionsLayout": "Polaris-BulkActions__BulkActionsLayout",
  "BulkActionsLayout--measuring": "Polaris-BulkActions--bulkActionsLayoutMeasuring",
  "BulkActionsMeasurerLayout": "Polaris-BulkActions__BulkActionsMeasurerLayout",
  "BulkActionButton": "Polaris-BulkActions__BulkActionButton",
  "disabled": "Polaris-BulkActions--disabled",
  "AllAction": "Polaris-BulkActions__AllAction"
};




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/BulkActions.js":
/*!***************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/BulkActions/BulkActions.js ***!
  \***************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BulkActions: () => (/* binding */ BulkActions)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/build/esm/utilities/css.js");
/* harmony import */ var _utilities_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./utilities.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/utilities.js");
/* harmony import */ var _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./BulkActions.css.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/BulkActions.css.js");
/* harmony import */ var _components_BulkActionMenu_BulkActionMenu_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./components/BulkActionMenu/BulkActionMenu.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionMenu/BulkActionMenu.js");
/* harmony import */ var _CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../CheckableButton/CheckableButton.js */ "./node_modules/@shopify/polaris/build/esm/components/CheckableButton/CheckableButton.js");
/* harmony import */ var _components_BulkActionsMeasurer_BulkActionsMeasurer_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ./components/BulkActionsMeasurer/BulkActionsMeasurer.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionsMeasurer/BulkActionsMeasurer.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/build/esm/utilities/i18n/hooks.js");
/* harmony import */ var _UnstyledButton_UnstyledButton_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../UnstyledButton/UnstyledButton.js */ "./node_modules/@shopify/polaris/build/esm/components/UnstyledButton/UnstyledButton.js");
/* harmony import */ var _Text_Text_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../Text/Text.js */ "./node_modules/@shopify/polaris/build/esm/components/Text/Text.js");
/* harmony import */ var _components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./components/BulkActionButton/BulkActionButton.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js");
/* harmony import */ var _Popover_Popover_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../Popover/Popover.js */ "./node_modules/@shopify/polaris/build/esm/components/Popover/Popover.js");
/* harmony import */ var _ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../ActionList/ActionList.js */ "./node_modules/@shopify/polaris/build/esm/components/ActionList/ActionList.js");
/* harmony import */ var _InlineStack_InlineStack_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../InlineStack/InlineStack.js */ "./node_modules/@shopify/polaris/build/esm/components/InlineStack/InlineStack.js");















const BulkActions = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.forwardRef)(function BulkActions({
  promotedActions,
  actions,
  disabled,
  buttonSize,
  paginatedSelectAllAction,
  paginatedSelectAllText,
  label,
  accessibilityLabel,
  selected,
  onToggleAll,
  onMoreActionPopoverToggle,
  width,
  selectMode
}, ref) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_1__.useI18n)();
  const [popoverActive, setPopoverActive] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [state, setState] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)((data, partialData) => {
    return {
      ...data,
      ...partialData
    };
  }, {
    disclosureWidth: 0,
    containerWidth: Infinity,
    actionsWidths: [],
    visiblePromotedActions: [],
    hiddenPromotedActions: [],
    hasMeasured: false
  });
  const {
    visiblePromotedActions,
    hiddenPromotedActions,
    containerWidth,
    disclosureWidth,
    actionsWidths,
    hasMeasured
  } = state;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (containerWidth === 0 || !promotedActions || promotedActions.length === 0) {
      return;
    }
    const {
      visiblePromotedActions,
      hiddenPromotedActions
    } = (0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__.getVisibleAndHiddenActionsIndices)(promotedActions, disclosureWidth, actionsWidths, containerWidth);
    setState({
      visiblePromotedActions,
      hiddenPromotedActions,
      hasMeasured: containerWidth !== Infinity
    });
  }, [containerWidth, disclosureWidth, promotedActions, actionsWidths]);
  const activatorLabel = !promotedActions || promotedActions && visiblePromotedActions.length === 0 ? i18n.translate('Polaris.ResourceList.BulkActions.actionsActivatorLabel') : i18n.translate('Polaris.ResourceList.BulkActions.moreActionsActivatorLabel');
  const paginatedSelectAllMarkup = paginatedSelectAllAction ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_UnstyledButton_UnstyledButton_js__WEBPACK_IMPORTED_MODULE_3__.UnstyledButton, {
    className: _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_4__["default"].AllAction,
    onClick: paginatedSelectAllAction.onAction,
    size: "slim",
    disabled: disabled
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Text_Text_js__WEBPACK_IMPORTED_MODULE_5__.Text, {
    as: "span",
    variant: "bodySm",
    fontWeight: "medium"
  }, paginatedSelectAllAction.content)) : null;
  const hasTextAndAction = paginatedSelectAllText && paginatedSelectAllAction;
  const ariaLive = hasTextAndAction ? 'polite' : undefined;
  const checkableButtonProps = {
    accessibilityLabel,
    label: hasTextAndAction ? paginatedSelectAllText : label,
    selected,
    onToggleAll,
    disabled,
    ariaLive,
    ref
  };
  const togglePopover = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    onMoreActionPopoverToggle?.(popoverActive);
    setPopoverActive(popoverActive => !popoverActive);
  }, [onMoreActionPopoverToggle, popoverActive]);
  const handleMeasurement = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(measurements => {
    const {
      hiddenActionsWidths: actionsWidths,
      containerWidth,
      disclosureWidth
    } = measurements;
    if (!promotedActions || promotedActions.length === 0) {
      return;
    }
    const {
      visiblePromotedActions,
      hiddenPromotedActions
    } = (0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__.getVisibleAndHiddenActionsIndices)(promotedActions, disclosureWidth, actionsWidths, containerWidth);
    setState({
      visiblePromotedActions,
      hiddenPromotedActions,
      actionsWidths,
      containerWidth,
      disclosureWidth,
      hasMeasured: true
    });
  }, [promotedActions]);
  const actionSections = (0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__.getActionSections)(actions);
  const promotedActionsMarkup = promotedActions ? promotedActions.filter((_, index) => {
    if (!visiblePromotedActions.includes(index)) {
      return false;
    }
    return true;
  }).map((action, index) => {
    if ((0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__.instanceOfMenuGroupDescriptor)(action)) {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_BulkActionMenu_BulkActionMenu_js__WEBPACK_IMPORTED_MODULE_6__.BulkActionMenu, Object.assign({
        key: index
      }, action, {
        isNewBadgeInBadgeActions: (0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__.isNewBadgeInBadgeActions)(actionSections),
        size: buttonSize
      }));
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_7__.BulkActionButton, Object.assign({
      key: index,
      disabled: disabled
    }, action, {
      size: buttonSize
    }));
  }) : null;
  const hiddenPromotedActionObjects = hiddenPromotedActions.map(index => promotedActions?.[index]);
  const mergedHiddenPromotedActions = hiddenPromotedActionObjects.reduce((memo, action) => {
    if (!action) return memo;
    if ((0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__.instanceOfMenuGroupDescriptor)(action)) {
      return memo.concat(action.actions);
    }
    return memo.concat(action);
  }, []);
  const hiddenPromotedSection = {
    items: mergedHiddenPromotedActions
  };
  const allHiddenActions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    if (actionSections) {
      return actionSections;
    }
    if (!actions) {
      return [];
    }
    let isAFlatArray = true;
    return actions.filter(action => action).reduce((memo, action) => {
      if ((0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__.instanceOfBulkActionListSection)(action)) {
        isAFlatArray = false;
        return memo.concat(action);
      }
      if (isAFlatArray) {
        if (memo.length === 0) {
          return [{
            items: [action]
          }];
        }
        const lastItem = memo[memo.length - 1];
        memo.splice(memo.length - 1, 1, {
          items: [...lastItem.items, action]
        });
        return memo;
      }
      isAFlatArray = true;
      return memo.concat({
        items: [action]
      });
    }, []);
  }, [actions, actionSections]);
  const activator = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_7__.BulkActionButton, {
    disclosure: true,
    showContentInButton: !promotedActionsMarkup,
    onAction: togglePopover,
    content: activatorLabel,
    disabled: disabled,
    indicator: (0,_utilities_js__WEBPACK_IMPORTED_MODULE_2__.isNewBadgeInBadgeActions)(actionSections),
    size: buttonSize
  });
  const actionsMarkup = allHiddenActions.length > 0 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Popover_Popover_js__WEBPACK_IMPORTED_MODULE_8__.Popover, {
    active: popoverActive,
    activator: activator,
    preferredAlignment: "right",
    onClose: togglePopover
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_9__.ActionList, {
    sections: hiddenPromotedSection.items.length > 0 ? [hiddenPromotedSection, ...allHiddenActions] : allHiddenActions,
    onActionAnyItem: togglePopover
  })) : null;
  const measurerMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_BulkActionsMeasurer_BulkActionsMeasurer_js__WEBPACK_IMPORTED_MODULE_10__.BulkActionsMeasurer, {
    promotedActions: promotedActions,
    disabled: disabled,
    buttonSize: buttonSize,
    handleMeasurement: handleMeasurement
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_4__["default"].BulkActions,
    style: width ? {
      width
    } : undefined
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_InlineStack_InlineStack_js__WEBPACK_IMPORTED_MODULE_11__.InlineStack, {
    gap: "400",
    blockAlign: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_4__["default"].BulkActionsSelectAllWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_12__.CheckableButton, checkableButtonProps), paginatedSelectAllMarkup), selectMode ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_4__["default"].BulkActionsPromotedActionsWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_InlineStack_InlineStack_js__WEBPACK_IMPORTED_MODULE_11__.InlineStack, {
    gap: "100",
    blockAlign: "center"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_4__["default"].BulkActionsOuterLayout
  }, measurerMarkup, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_13__.classNames)(_BulkActions_css_js__WEBPACK_IMPORTED_MODULE_4__["default"].BulkActionsLayout, !hasMeasured && _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_4__["default"]['BulkActionsLayout--measuring'])
  }, promotedActionsMarkup)), actionsMarkup)) : null));
});




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js":
/*!************************************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js ***!
  \************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BulkActionButton: () => (/* binding */ BulkActionButton)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/MenuHorizontalIcon.svg.mjs");
/* harmony import */ var _utilities_use_component_did_mount_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../utilities/use-component-did-mount.js */ "./node_modules/@shopify/polaris/build/esm/utilities/use-component-did-mount.js");
/* harmony import */ var _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../BulkActions.css.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/BulkActions.css.js");
/* harmony import */ var _Indicator_Indicator_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../../Indicator/Indicator.js */ "./node_modules/@shopify/polaris/build/esm/components/Indicator/Indicator.js");
/* harmony import */ var _Tooltip_Tooltip_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../../Tooltip/Tooltip.js */ "./node_modules/@shopify/polaris/build/esm/components/Tooltip/Tooltip.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../Button/Button.js */ "./node_modules/@shopify/polaris/build/esm/components/Button/Button.js");
/* harmony import */ var _Icon_Icon_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../Icon/Icon.js */ "./node_modules/@shopify/polaris/build/esm/components/Icon/Icon.js");









function BulkActionButton({
  handleMeasurement,
  url,
  external,
  onAction,
  content,
  disclosure,
  accessibilityLabel,
  disabled,
  destructive,
  indicator,
  showContentInButton,
  size
}) {
  const bulkActionButton = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  (0,_utilities_use_component_did_mount_js__WEBPACK_IMPORTED_MODULE_1__.useComponentDidMount)(() => {
    if (handleMeasurement && bulkActionButton.current) {
      const width = bulkActionButton.current.getBoundingClientRect().width;
      handleMeasurement(width);
    }
  });
  const isActivatorForMoreActionsPopover = disclosure && !showContentInButton;
  const buttonContent = isActivatorForMoreActionsPopover ? undefined : content;
  const buttonMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_2__.Button, {
    external: external,
    url: url,
    accessibilityLabel: isActivatorForMoreActionsPopover ? content : accessibilityLabel,
    tone: destructive ? 'critical' : undefined,
    disclosure: disclosure && showContentInButton,
    onClick: onAction,
    disabled: disabled,
    size: size,
    icon: isActivatorForMoreActionsPopover ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Icon_Icon_js__WEBPACK_IMPORTED_MODULE_3__.Icon, {
      source: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_4__.S,
      tone: "base"
    }) : undefined
  }, buttonContent);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_5__["default"].BulkActionButton,
    ref: bulkActionButton
  }, isActivatorForMoreActionsPopover ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Tooltip_Tooltip_js__WEBPACK_IMPORTED_MODULE_6__.Tooltip, {
    content: content,
    preferredPosition: "below"
  }, buttonMarkup) : buttonMarkup, indicator && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Indicator_Indicator_js__WEBPACK_IMPORTED_MODULE_7__.Indicator, null));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionMenu/BulkActionMenu.js":
/*!********************************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionMenu/BulkActionMenu.js ***!
  \********************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BulkActionMenu: () => (/* binding */ BulkActionMenu)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _utilities_use_toggle_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../utilities/use-toggle.js */ "./node_modules/@shopify/polaris/build/esm/utilities/use-toggle.js");
/* harmony import */ var _BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../BulkActionButton/BulkActionButton.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js");
/* harmony import */ var _Popover_Popover_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../Popover/Popover.js */ "./node_modules/@shopify/polaris/build/esm/components/Popover/Popover.js");
/* harmony import */ var _ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../ActionList/ActionList.js */ "./node_modules/@shopify/polaris/build/esm/components/ActionList/ActionList.js");






function BulkActionMenu({
  title,
  actions,
  isNewBadgeInBadgeActions,
  size
}) {
  const {
    value: isVisible,
    toggle: toggleMenuVisibility
  } = (0,_utilities_use_toggle_js__WEBPACK_IMPORTED_MODULE_1__.useToggle)(false);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Popover_Popover_js__WEBPACK_IMPORTED_MODULE_2__.Popover, {
    active: isVisible,
    activator: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_3__.BulkActionButton, {
      disclosure: true,
      showContentInButton: true,
      onAction: toggleMenuVisibility,
      content: title,
      indicator: isNewBadgeInBadgeActions,
      size: size
    }),
    onClose: toggleMenuVisibility,
    preferInputActivator: true
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_4__.ActionList, {
    items: actions,
    onActionAnyItem: toggleMenuVisibility
  })));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionsMeasurer/BulkActionsMeasurer.js":
/*!******************************************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionsMeasurer/BulkActionsMeasurer.js ***!
  \******************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BulkActionsMeasurer: () => (/* binding */ BulkActionsMeasurer)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _utilities_use_event_listener_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../../utilities/use-event-listener.js */ "./node_modules/@shopify/polaris/build/esm/utilities/use-event-listener.js");
/* harmony import */ var _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../BulkActions.css.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/BulkActions.css.js");
/* harmony import */ var _utilities_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../utilities.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/utilities.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/build/esm/utilities/i18n/hooks.js");
/* harmony import */ var _BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../BulkActionButton/BulkActionButton.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js");







const ACTION_SPACING = 4;
function BulkActionsMeasurer({
  promotedActions = [],
  disabled,
  buttonSize,
  handleMeasurement: handleMeasurementProp
}) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_1__.useI18n)();
  const containerNode = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  const activatorLabel = i18n.translate('Polaris.ResourceList.BulkActions.moreActionsActivatorLabel');
  const activator = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_2__.BulkActionButton, {
    disclosure: true,
    content: activatorLabel
  });
  const handleMeasurement = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    if (!containerNode.current) {
      return;
    }
    const containerWidth = containerNode.current.offsetWidth;
    const hiddenActionNodes = containerNode.current.children;
    const hiddenActionNodesArray = Array.from(hiddenActionNodes);
    const hiddenActionsWidths = hiddenActionNodesArray.map(node => {
      const buttonWidth = Math.ceil(node.getBoundingClientRect().width);
      return buttonWidth + ACTION_SPACING;
    });
    const disclosureWidth = hiddenActionsWidths.pop() || 0;
    handleMeasurementProp({
      containerWidth,
      disclosureWidth,
      hiddenActionsWidths
    });
  }, [handleMeasurementProp]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    handleMeasurement();
  }, [handleMeasurement, promotedActions]);
  const promotedActionsMarkup = promotedActions.map((action, index) => {
    if ((0,_utilities_js__WEBPACK_IMPORTED_MODULE_3__.instanceOfMenuGroupDescriptor)(action)) {
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_2__.BulkActionButton, {
        key: index,
        disclosure: true,
        showContentInButton: true,
        content: action.title,
        size: buttonSize
      });
    }
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_2__.BulkActionButton, Object.assign({
      key: index,
      disabled: disabled
    }, action, {
      size: buttonSize
    }));
  });
  (0,_utilities_use_event_listener_js__WEBPACK_IMPORTED_MODULE_4__.useEventListener)('resize', handleMeasurement);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _BulkActions_css_js__WEBPACK_IMPORTED_MODULE_5__["default"].BulkActionsMeasurerLayout,
    ref: containerNode
  }, promotedActionsMarkup, activator);
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/utilities.js":
/*!*************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/BulkActions/utilities.js ***!
  \*************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getActionSections: () => (/* binding */ getActionSections),
/* harmony export */   getVisibleAndHiddenActionsIndices: () => (/* binding */ getVisibleAndHiddenActionsIndices),
/* harmony export */   instanceOfBulkActionArray: () => (/* binding */ instanceOfBulkActionArray),
/* harmony export */   instanceOfBulkActionListSection: () => (/* binding */ instanceOfBulkActionListSection),
/* harmony export */   instanceOfBulkActionListSectionArray: () => (/* binding */ instanceOfBulkActionListSectionArray),
/* harmony export */   instanceOfMenuGroupDescriptor: () => (/* binding */ instanceOfMenuGroupDescriptor),
/* harmony export */   isNewBadgeInBadgeActions: () => (/* binding */ isNewBadgeInBadgeActions)
/* harmony export */ });
function getVisibleAndHiddenActionsIndices(promotedActions = [], disclosureWidth, actionsWidths, containerWidth) {
  const sumTabWidths = actionsWidths.reduce((sum, width) => sum + width, 0);
  const arrayOfPromotedActionsIndices = promotedActions.map((_, index) => {
    return index;
  });
  const visiblePromotedActions = [];
  const hiddenPromotedActions = [];
  if (containerWidth > sumTabWidths) {
    visiblePromotedActions.push(...arrayOfPromotedActionsIndices);
  } else {
    let accumulatedWidth = 0;
    let hasReturned = false;
    arrayOfPromotedActionsIndices.forEach(currentPromotedActionsIndex => {
      const currentActionsWidth = actionsWidths[currentPromotedActionsIndex];
      const notEnoughSpace = accumulatedWidth + currentActionsWidth >= containerWidth - disclosureWidth;
      if (notEnoughSpace || hasReturned) {
        hiddenPromotedActions.push(currentPromotedActionsIndex);
        hasReturned = true;
        return;
      }
      visiblePromotedActions.push(currentPromotedActionsIndex);
      accumulatedWidth += currentActionsWidth;
    });
  }
  return {
    visiblePromotedActions,
    hiddenPromotedActions
  };
}
function instanceOfBulkActionListSectionArray(actions) {
  const validList = actions.filter(action => {
    return action.items;
  });
  return actions.length === validList.length;
}
function instanceOfBulkActionArray(actions) {
  const validList = actions.filter(action => {
    return !action.items;
  });
  return actions.length === validList.length;
}
function instanceOfMenuGroupDescriptor(action) {
  return 'title' in action && 'actions' in action;
}
function instanceOfBulkActionListSection(action) {
  return 'items' in action;
}
function getActionSections(actions) {
  if (!actions || actions.length === 0) {
    return;
  }
  if (instanceOfBulkActionListSectionArray(actions)) {
    return actions;
  }
  if (instanceOfBulkActionArray(actions)) {
    return [{
      items: actions
    }];
  }
}
function isNewBadgeInBadgeActions(actionSections) {
  if (!actionSections) return false;
  for (const action of actionSections) {
    for (const item of action.items) {
      if (item.badge?.tone === 'new') return true;
    }
  }
  return false;
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/CheckableButton/CheckableButton.css.js":
/*!***************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/CheckableButton/CheckableButton.css.js ***!
  \***************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ styles)
/* harmony export */ });
var styles = {
  "CheckableButton": "Polaris-CheckableButton",
  "Checkbox": "Polaris-CheckableButton__Checkbox",
  "Label": "Polaris-CheckableButton__Label"
};




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/CheckableButton/CheckableButton.js":
/*!***********************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/CheckableButton/CheckableButton.js ***!
  \***********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CheckableButton: () => (/* binding */ CheckableButton)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _CheckableButton_css_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./CheckableButton.css.js */ "./node_modules/@shopify/polaris/build/esm/components/CheckableButton/CheckableButton.css.js");
/* harmony import */ var _Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../Checkbox/Checkbox.js */ "./node_modules/@shopify/polaris/build/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _Text_Text_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../Text/Text.js */ "./node_modules/@shopify/polaris/build/esm/components/Text/Text.js");





const CheckableButton = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.forwardRef)(function CheckableButton({
  accessibilityLabel,
  label = '',
  onToggleAll,
  selected,
  disabled,
  ariaLive
}, ref) {
  const checkBoxRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  function focus() {
    checkBoxRef?.current?.focus();
  }
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useImperativeHandle)(ref, () => {
    return {
      focus
    };
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _CheckableButton_css_js__WEBPACK_IMPORTED_MODULE_1__["default"].CheckableButton,
    onClick: onToggleAll
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _CheckableButton_css_js__WEBPACK_IMPORTED_MODULE_1__["default"].Checkbox
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_2__.Checkbox, {
    label: accessibilityLabel,
    labelHidden: true,
    checked: selected,
    disabled: disabled,
    onChange: onToggleAll,
    ref: checkBoxRef
  })), label ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: _CheckableButton_css_js__WEBPACK_IMPORTED_MODULE_1__["default"].Label,
    "aria-live": ariaLive
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Text_Text_js__WEBPACK_IMPORTED_MODULE_3__.Text, {
    as: "span",
    variant: "bodySm",
    fontWeight: "medium"
  }, label)) : null);
});




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/Checkbox/Checkbox.css.js":
/*!*************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/Checkbox/Checkbox.css.js ***!
  \*************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ styles)
/* harmony export */ });
var styles = {
  "Checkbox": "Polaris-Checkbox",
  "ChoiceLabel": "Polaris-Checkbox__ChoiceLabel",
  "Backdrop": "Polaris-Checkbox__Backdrop",
  "Input": "Polaris-Checkbox__Input",
  "Input-indeterminate": "Polaris-Checkbox__Input--indeterminate",
  "Icon": "Polaris-Checkbox__Icon",
  "animated": "Polaris-Checkbox--animated",
  "toneMagic": "Polaris-Checkbox--toneMagic",
  "hover": "Polaris-Checkbox--hover",
  "error": "Polaris-Checkbox--error",
  "checked": "Polaris-Checkbox--checked",
  "pathAnimation": "Polaris-Checkbox--pathAnimation"
};




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/Checkbox/Checkbox.js":
/*!*********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/Checkbox/Checkbox.js ***!
  \*********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Checkbox: () => (/* binding */ Checkbox)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/MinusIcon.svg.mjs");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/build/esm/utilities/css.js");
/* harmony import */ var _utilities_listbox_context_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/listbox/context.js */ "./node_modules/@shopify/polaris/build/esm/utilities/listbox/context.js");
/* harmony import */ var _Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./Checkbox.css.js */ "./node_modules/@shopify/polaris/build/esm/components/Checkbox/Checkbox.css.js");
/* harmony import */ var _Choice_Choice_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../Choice/Choice.js */ "./node_modules/@shopify/polaris/build/esm/components/Choice/Choice.js");
/* harmony import */ var _InlineError_InlineError_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../InlineError/InlineError.js */ "./node_modules/@shopify/polaris/build/esm/components/InlineError/InlineError.js");
/* harmony import */ var _Icon_Icon_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../Icon/Icon.js */ "./node_modules/@shopify/polaris/build/esm/components/Icon/Icon.js");









const Checkbox = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.forwardRef)(function Checkbox({
  ariaControls,
  ariaDescribedBy: ariaDescribedByProp,
  label,
  labelHidden,
  checked = false,
  helpText,
  disabled,
  id: idProp,
  name,
  value,
  error,
  onChange,
  onFocus,
  onBlur,
  labelClassName,
  fill,
  bleed,
  bleedBlockStart,
  bleedBlockEnd,
  bleedInlineStart,
  bleedInlineEnd,
  tone
}, ref) {
  const inputNode = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  const uniqId = (0,react__WEBPACK_IMPORTED_MODULE_0__.useId)();
  const id = idProp ?? uniqId;
  const isWithinListbox = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_utilities_listbox_context_js__WEBPACK_IMPORTED_MODULE_1__.WithinListboxContext);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useImperativeHandle)(ref, () => ({
    focus: () => {
      if (inputNode.current) {
        inputNode.current.focus();
      }
    }
  }));
  const handleBlur = () => {
    onBlur && onBlur();
  };
  const handleOnClick = () => {
    if (onChange == null || inputNode.current == null || disabled) {
      return;
    }
    onChange(inputNode.current.checked, id);
    inputNode.current.focus();
  };
  const describedBy = [];
  if (error && typeof error !== 'boolean') {
    describedBy.push((0,_InlineError_InlineError_js__WEBPACK_IMPORTED_MODULE_2__.errorTextID)(id));
  }
  if (helpText) {
    describedBy.push((0,_Choice_Choice_js__WEBPACK_IMPORTED_MODULE_3__.helpTextID)(id));
  }
  if (ariaDescribedByProp) {
    describedBy.push(ariaDescribedByProp);
  }
  const ariaDescribedBy = describedBy.length ? describedBy.join(' ') : undefined;
  const wrapperClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_4__.classNames)(_Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__["default"].Checkbox, error && _Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__["default"].error);
  const isIndeterminate = checked === 'indeterminate';
  const isChecked = !isIndeterminate && Boolean(checked);
  const indeterminateAttributes = isIndeterminate ? {
    indeterminate: 'true',
    'aria-checked': 'mixed'
  } : {
    'aria-checked': isChecked
  };
  const iconSource = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("svg", {
    viewBox: "0 0 16 16",
    shapeRendering: "geometricPrecision",
    textRendering: "geometricPrecision"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("path", {
    className: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_4__.classNames)(checked && _Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__["default"].checked),
    d: "M1.5,5.5L3.44655,8.22517C3.72862,8.62007,4.30578,8.64717,4.62362,8.28044L10.5,1.5",
    transform: "translate(2 2.980376)",
    opacity: "0",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    pathLength: "1"
  }));
  const inputClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_4__.classNames)(_Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__["default"].Input, isIndeterminate && _Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__["default"]['Input-indeterminate'], tone && _Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__["default"][(0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_4__.variationName)('tone', tone)]);
  const extraChoiceProps = {
    helpText,
    error,
    bleed,
    bleedBlockStart,
    bleedBlockEnd,
    bleedInlineStart,
    bleedInlineEnd
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Choice_Choice_js__WEBPACK_IMPORTED_MODULE_3__.Choice, Object.assign({
    id: id,
    label: label,
    labelHidden: labelHidden,
    disabled: disabled,
    labelClassName: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_4__.classNames)(_Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__["default"].ChoiceLabel, labelClassName),
    fill: fill,
    tone: tone
  }, extraChoiceProps), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: wrapperClassName
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("input", Object.assign({
    ref: inputNode,
    id: id,
    name: name,
    value: value,
    type: "checkbox",
    checked: isChecked,
    disabled: disabled,
    className: inputClassName,
    onBlur: handleBlur,
    onChange: noop,
    onClick: handleOnClick,
    onFocus: onFocus,
    "aria-invalid": error != null,
    "aria-controls": ariaControls,
    "aria-describedby": ariaDescribedBy,
    role: isWithinListbox ? 'presentation' : 'checkbox'
  }, indeterminateAttributes)), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: _Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__["default"].Backdrop,
    onClick: stopPropagation,
    onKeyUp: stopPropagation
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_4__.classNames)(_Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__["default"].Icon, !isIndeterminate && _Checkbox_css_js__WEBPACK_IMPORTED_MODULE_5__["default"].animated)
  }, isIndeterminate ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Icon_Icon_js__WEBPACK_IMPORTED_MODULE_6__.Icon, {
    source: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_7__.S
  }) : iconSource)));
});
function noop() {}
function stopPropagation(event) {
  event.stopPropagation();
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/Choice/Choice.css.js":
/*!*********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/Choice/Choice.css.js ***!
  \*********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ styles)
/* harmony export */ });
var styles = {
  "Choice": "Polaris-Choice",
  "labelHidden": "Polaris-Choice--labelHidden",
  "Label": "Polaris-Choice__Label",
  "Control": "Polaris-Choice__Control",
  "disabled": "Polaris-Choice--disabled",
  "toneMagic": "Polaris-Choice--toneMagic",
  "Descriptions": "Polaris-Choice__Descriptions",
  "HelpText": "Polaris-Choice__HelpText"
};




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/Choice/Choice.js":
/*!*****************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/Choice/Choice.js ***!
  \*****************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Choice: () => (/* binding */ Choice),
/* harmony export */   helpTextID: () => (/* binding */ helpTextID)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/build/esm/utilities/css.js");
/* harmony import */ var _Choice_css_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./Choice.css.js */ "./node_modules/@shopify/polaris/build/esm/components/Choice/Choice.css.js");
/* harmony import */ var _Text_Text_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../Text/Text.js */ "./node_modules/@shopify/polaris/build/esm/components/Text/Text.js");
/* harmony import */ var _InlineError_InlineError_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../InlineError/InlineError.js */ "./node_modules/@shopify/polaris/build/esm/components/InlineError/InlineError.js");






function Choice({
  id,
  label,
  disabled,
  error,
  children,
  labelHidden,
  helpText,
  onClick,
  labelClassName,
  fill,
  bleed,
  bleedBlockStart,
  bleedBlockEnd,
  bleedInlineStart,
  bleedInlineEnd,
  tone
}) {
  const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.classNames)(_Choice_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].Choice, labelHidden && _Choice_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].labelHidden, disabled && _Choice_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].disabled, tone && _Choice_css_js__WEBPACK_IMPORTED_MODULE_2__["default"][(0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.variationName)('tone', tone)], labelClassName);
  const labelStyle = {
    // Pass through overrides for bleed values if they're set by the prop
    ...(0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.getResponsiveProps)('choice', 'bleed-block-end', 'space', bleedBlockEnd || bleed),
    ...(0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.getResponsiveProps)('choice', 'bleed-block-start', 'space', bleedBlockStart || bleed),
    ...(0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.getResponsiveProps)('choice', 'bleed-inline-start', 'space', bleedInlineStart || bleed),
    ...(0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.getResponsiveProps)('choice', 'bleed-inline-end', 'space', bleedInlineEnd || bleed),
    ...Object.fromEntries(Object.entries((0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.getResponsiveValue)('choice', 'fill', fill)).map(
    // Map "true" => "100%" and "false" => "auto" for use in
    // inline/block-size calc()
    ([key, value]) => [key, value ? '100%' : 'auto']))
  };
  const labelMarkup =
  /*#__PURE__*/
  // NOTE: Can't use a Box here for a few reasons:
  // - as="label" fails `Element` typecheck (even though the JS works)
  // - Can't pass hard coded values to padding (forced to tokens)
  // - Can't pass negative values to padding
  // - Can't pass margins at all
  react__WEBPACK_IMPORTED_MODULE_0___default().createElement("label", {
    className: className,
    htmlFor: id,
    onClick: onClick,
    style: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.sanitizeCustomProperties)(labelStyle)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: _Choice_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].Control
  }, children), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: _Choice_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].Label
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Text_Text_js__WEBPACK_IMPORTED_MODULE_3__.Text, {
    as: "span",
    variant: "bodyMd"
  }, label)));
  const helpTextMarkup = helpText ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _Choice_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].HelpText,
    id: helpTextID(id)
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Text_Text_js__WEBPACK_IMPORTED_MODULE_3__.Text, {
    as: "span"
    // `undefined` means color: inherit
    // the nearest ancestor with a specified color is .Descriptions in Choice.scss
    ,
    tone: disabled ? undefined : 'subdued'
  }, helpText)) : null;
  const errorMarkup = error && typeof error !== 'boolean' && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _Choice_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].Error
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_InlineError_InlineError_js__WEBPACK_IMPORTED_MODULE_4__.InlineError, {
    message: error,
    fieldID: id
  }));
  const descriptionMarkup = helpTextMarkup || errorMarkup ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _Choice_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].Descriptions
  }, errorMarkup, helpTextMarkup) : null;
  return descriptionMarkup ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", null, labelMarkup, descriptionMarkup) : labelMarkup;
}
function helpTextID(id) {
  return `${id}HelpText`;
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/EmptySearchResult/EmptySearchResult.js":
/*!***************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/EmptySearchResult/EmptySearchResult.js ***!
  \***************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   EmptySearchResult: () => (/* binding */ EmptySearchResult)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _illustrations_empty_search_svg_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./illustrations/empty-search.svg.js */ "./node_modules/@shopify/polaris/build/esm/components/EmptySearchResult/illustrations/empty-search.svg.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/build/esm/utilities/i18n/hooks.js");
/* harmony import */ var _LegacyStack_LegacyStack_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../LegacyStack/LegacyStack.js */ "./node_modules/@shopify/polaris/build/esm/components/LegacyStack/LegacyStack.js");
/* harmony import */ var _Text_Text_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../Text/Text.js */ "./node_modules/@shopify/polaris/build/esm/components/Text/Text.js");
/* harmony import */ var _Image_Image_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../Image/Image.js */ "./node_modules/@shopify/polaris/build/esm/components/Image/Image.js");







function EmptySearchResult({
  title,
  description,
  withIllustration
}) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_1__.useI18n)();
  const altText = i18n.translate('Polaris.EmptySearchResult.altText');
  const descriptionMarkup = description ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("p", null, description) : null;
  const illustrationMarkup = withIllustration ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Image_Image_js__WEBPACK_IMPORTED_MODULE_2__.Image, {
    alt: altText,
    source: _illustrations_empty_search_svg_js__WEBPACK_IMPORTED_MODULE_3__["default"],
    draggable: false
  }) : null;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_LegacyStack_LegacyStack_js__WEBPACK_IMPORTED_MODULE_4__.LegacyStack, {
    alignment: "center",
    vertical: true
  }, illustrationMarkup, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Text_Text_js__WEBPACK_IMPORTED_MODULE_5__.Text, {
    variant: "headingLg",
    as: "p"
  }, title), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Text_Text_js__WEBPACK_IMPORTED_MODULE_5__.Text, {
    tone: "subdued",
    as: "span"
  }, descriptionMarkup));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/EmptySearchResult/illustrations/empty-search.svg.js":
/*!****************************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/EmptySearchResult/illustrations/empty-search.svg.js ***!
  \****************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ emptySearch)
/* harmony export */ });
var img = "data:image/svg+xml,%3csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3e%3cpath fill-rule='evenodd' d='M41.87 24a17.87 17.87 0 11-35.74 0 17.87 17.87 0 0135.74 0zm-3.15 18.96a24 24 0 114.24-4.24L59.04 54.8a3 3 0 11-4.24 4.24L38.72 42.96z' fill='%238C9196'/%3e%3c/svg%3e";
  var emptySearch = img;




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/Indicator/Indicator.css.js":
/*!***************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/Indicator/Indicator.css.js ***!
  \***************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ styles)
/* harmony export */ });
var styles = {
  "Indicator": "Polaris-Indicator",
  "pulseIndicator": "Polaris-Indicator--pulseIndicator"
};




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/Indicator/Indicator.js":
/*!***********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/Indicator/Indicator.js ***!
  \***********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Indicator: () => (/* binding */ Indicator)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/build/esm/utilities/css.js");
/* harmony import */ var _Indicator_css_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./Indicator.css.js */ "./node_modules/@shopify/polaris/build/esm/components/Indicator/Indicator.css.js");




function Indicator({
  pulse = true
}) {
  const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.classNames)(_Indicator_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].Indicator, pulse && _Indicator_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].pulseIndicator);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: className
  });
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/ResourceItem/ResourceItem.css.js":
/*!*********************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/ResourceItem/ResourceItem.css.js ***!
  \*********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ styles)
/* harmony export */ });
var styles = {
  "ResourceItem": "Polaris-ResourceItem",
  "Actions": "Polaris-ResourceItem__Actions",
  "ItemWrapper": "Polaris-ResourceItem__ItemWrapper",
  "CheckboxWrapper": "Polaris-ResourceItem__CheckboxWrapper",
  "focusedInner": "Polaris-ResourceItem--focusedInner",
  "focused": "Polaris-ResourceItem--focused",
  "selected": "Polaris-ResourceItem--selected",
  "Link": "Polaris-ResourceItem__Link",
  "Button": "Polaris-ResourceItem__Button",
  "selectable": "Polaris-ResourceItem--selectable",
  "disabled": "Polaris-ResourceItem--disabled",
  "ListItem": "Polaris-ResourceItem__ListItem",
  "hasBulkActions": "Polaris-ResourceItem--hasBulkActions"
};




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/ResourceItem/ResourceItem.js":
/*!*****************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/ResourceItem/ResourceItem.js ***!
  \*****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ResourceItem: () => (/* binding */ ResourceItem)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/MenuHorizontalIcon.svg.mjs");
/* harmony import */ var react_fast_compare__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-fast-compare */ "./node_modules/react-fast-compare/index.js");
/* harmony import */ var react_fast_compare__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_fast_compare__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _utilities_breakpoints_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! ../../utilities/breakpoints.js */ "./node_modules/@shopify/polaris/build/esm/utilities/breakpoints.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/build/esm/utilities/css.js");
/* harmony import */ var _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./ResourceItem.css.js */ "./node_modules/@shopify/polaris/build/esm/components/ResourceItem/ResourceItem.css.js");
/* harmony import */ var _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ../../utilities/resource-list/types.js */ "./node_modules/@shopify/polaris/build/esm/utilities/resource-list/types.js");
/* harmony import */ var _utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! ../../utilities/resource-list/context.js */ "./node_modules/@shopify/polaris/build/esm/utilities/resource-list/context.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/build/esm/utilities/i18n/hooks.js");
/* harmony import */ var _Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../Checkbox/Checkbox.js */ "./node_modules/@shopify/polaris/build/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../ButtonGroup/ButtonGroup.js */ "./node_modules/@shopify/polaris/build/esm/components/ButtonGroup/ButtonGroup.js");
/* harmony import */ var _Button_utils_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../Button/utils.js */ "./node_modules/@shopify/polaris/build/esm/components/Button/utils.js");
/* harmony import */ var _Popover_Popover_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../Popover/Popover.js */ "./node_modules/@shopify/polaris/build/esm/components/Popover/Popover.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../Button/Button.js */ "./node_modules/@shopify/polaris/build/esm/components/Button/Button.js");
/* harmony import */ var _ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../ActionList/ActionList.js */ "./node_modules/@shopify/polaris/build/esm/components/ActionList/ActionList.js");
/* harmony import */ var _Box_Box_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../Box/Box.js */ "./node_modules/@shopify/polaris/build/esm/components/Box/Box.js");
/* harmony import */ var _InlineGrid_InlineGrid_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../InlineGrid/InlineGrid.js */ "./node_modules/@shopify/polaris/build/esm/components/InlineGrid/InlineGrid.js");
/* harmony import */ var _InlineStack_InlineStack_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../InlineStack/InlineStack.js */ "./node_modules/@shopify/polaris/build/esm/components/InlineStack/InlineStack.js");
/* harmony import */ var _UnstyledLink_UnstyledLink_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../UnstyledLink/UnstyledLink.js */ "./node_modules/@shopify/polaris/build/esm/components/UnstyledLink/UnstyledLink.js");




















class BaseResourceItem extends react__WEBPACK_IMPORTED_MODULE_0__.Component {
  constructor(...args) {
    super(...args);
    this.state = {
      actionsMenuVisible: false,
      focused: false,
      focusedInner: false,
      selected: isSelected(this.props.id, this.props.context.selectedItems)
    };
    this.node = null;
    this.overlayRef = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    this.buttonOverlay = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    this.setNode = node => {
      this.node = node;
    };
    this.handleFocus = event => {
      if (event.target === this.buttonOverlay.current || this.node && event.target === this.overlayRef.current) {
        this.setState({
          focused: true,
          focusedInner: false
        });
      } else if (this.node && this.node.contains(event.target)) {
        this.setState({
          focused: true,
          focusedInner: true
        });
      }
    };
    this.handleBlur = ({
      relatedTarget
    }) => {
      if (this.node && relatedTarget instanceof Element && this.node.contains(relatedTarget)) {
        return;
      }
      this.setState({
        focused: false,
        focusedInner: false
      });
    };
    this.handleMouseOut = () => {
      this.state.focused && this.setState({
        focused: false,
        focusedInner: false
      });
      if (this.props.onMouseOut) {
        this.props.onMouseOut();
      }
    };
    this.handleLargerSelectionArea = event => {
      stopPropagation(event);
      this.handleSelection(!this.state.selected, event.nativeEvent.shiftKey);
    };
    this.handleSelection = (value, shiftKey) => {
      const {
        id,
        sortOrder,
        context: {
          onSelectionChange
        }
      } = this.props;
      if (id == null || onSelectionChange == null) {
        return;
      }
      this.setState({
        focused: value,
        focusedInner: value
      });
      onSelectionChange(value, id, sortOrder, shiftKey);
    };
    this.handleClick = event => {
      stopPropagation(event);
      const {
        id,
        onClick,
        url,
        context: {
          selectMode
        }
      } = this.props;
      const {
        ctrlKey,
        metaKey
      } = event.nativeEvent;
      const anchor = this.node && this.node.querySelector('a');
      if (selectMode) {
        this.handleLargerSelectionArea(event);
        return;
      }
      if (anchor === event.target) {
        return;
      }
      if (onClick) {
        onClick(id);
      }
      if (url && (ctrlKey || metaKey)) {
        window.open(url, '_blank');
        return;
      }
      if (url && anchor) {
        anchor.click();
      }
    };
    // This fires onClick when there is a URL on the item
    this.handleKeyUp = event => {
      const {
        disabled,
        onClick = noop,
        context: {
          selectMode
        }
      } = this.props;
      const {
        key
      } = event;
      if (key === 'Enter' && this.props.url && !selectMode && !disabled) {
        onClick();
      }
    };
    this.handleActionsClick = () => {
      this.setState(({
        actionsMenuVisible
      }) => ({
        actionsMenuVisible: !actionsMenuVisible
      }));
    };
    this.handleCloseRequest = () => {
      this.setState({
        actionsMenuVisible: false
      });
    };
  }
  static getDerivedStateFromProps(nextProps, prevState) {
    const selected = isSelected(nextProps.id, nextProps.context.selectedItems);
    if (prevState.selected === selected) {
      return null;
    }
    return {
      selected
    };
  }
  shouldComponentUpdate(nextProps, nextState) {
    const {
      children: nextChildren,
      context: {
        selectedItems: nextSelectedItems,
        ...restNextContext
      },
      ...restNextProps
    } = nextProps;
    const {
      children,
      context: {
        selectedItems,
        ...restContext
      },
      ...restProps
    } = this.props;
    const nextSelectMode = nextProps.context.selectMode;
    return !react_fast_compare__WEBPACK_IMPORTED_MODULE_1___default()(this.state, nextState) || this.props.context.selectMode !== nextSelectMode || !nextProps.context.selectMode && (!react_fast_compare__WEBPACK_IMPORTED_MODULE_1___default()(restProps, restNextProps) || !react_fast_compare__WEBPACK_IMPORTED_MODULE_1___default()(restContext, restNextContext));
  }
  render() {
    const {
      children,
      url,
      external,
      media,
      shortcutActions,
      ariaControls,
      ariaExpanded,
      persistActions = false,
      accessibilityLabel,
      name,
      context: {
        selectable,
        selectMode,
        hasBulkActions,
        loading,
        resourceName
      },
      i18n,
      verticalAlignment,
      dataHref,
      breakpoints,
      onMouseOver,
      disabled
    } = this.props;
    const {
      actionsMenuVisible,
      focused,
      focusedInner,
      selected
    } = this.state;
    let ownedMarkup = null;
    let handleMarkup = null;
    if (selectable) {
      const checkboxAccessibilityLabel = name || accessibilityLabel || i18n.translate('Polaris.Common.checkbox');
      handleMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
        className: _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].CheckboxWrapper,
        onClick: stopPropagation,
        onChange: this.handleLargerSelectionArea
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(UseId, null, id => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_3__.Checkbox, {
        id: id,
        label: checkboxAccessibilityLabel,
        labelHidden: true,
        checked: selected,
        disabled: loading || disabled,
        bleedInlineStart: "300",
        bleedInlineEnd: "300",
        bleedBlockStart: "300",
        bleedBlockEnd: "300",
        fill: true,
        labelClassName: _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].CheckboxLabel
      })));
    }
    if (media || selectable) {
      ownedMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_InlineStack_InlineStack_js__WEBPACK_IMPORTED_MODULE_4__.InlineStack, {
        gap: "300",
        blockAlign: media && selectable ? 'center' : getAlignment(verticalAlignment)
      }, handleMarkup, media);
    }
    const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_5__.classNames)(_ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].ResourceItem, focused && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].focused, selectable && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].selectable, selected && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].selected, selectMode && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].selectMode, persistActions && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].persistActions, focusedInner && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].focusedInner, disabled && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].disabled);
    const listItemClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_5__.classNames)(_ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].ListItem, focused && !focusedInner && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].focused, hasBulkActions && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].hasBulkActions, selected && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].selected, selectable && _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].selectable);
    let actionsMarkup = null;
    let disclosureMarkup = null;
    if (shortcutActions && !loading) {
      if (persistActions) {
        actionsMarkup = breakpoints?.lgUp ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
          className: _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].Actions,
          onClick: stopPropagation
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_6__.ButtonGroup, null, (0,_Button_utils_js__WEBPACK_IMPORTED_MODULE_7__.buttonsFrom)(shortcutActions, {
          variant: 'tertiary'
        }))) : null;
        const disclosureAccessibilityLabel = name ? i18n.translate('Polaris.ResourceList.Item.actionsDropdownLabel', {
          accessibilityLabel: name
        }) : i18n.translate('Polaris.ResourceList.Item.actionsDropdown');
        disclosureMarkup = !selectMode && breakpoints?.lgDown ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
          onClick: stopPropagation
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Popover_Popover_js__WEBPACK_IMPORTED_MODULE_8__.Popover, {
          activator: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_9__.Button, {
            accessibilityLabel: disclosureAccessibilityLabel,
            onClick: this.handleActionsClick,
            variant: "tertiary",
            icon: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_10__.S
          }),
          onClose: this.handleCloseRequest,
          active: actionsMenuVisible
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_11__.ActionList, {
          items: shortcutActions
        }))) : null;
      } else if (breakpoints?.lgUp) {
        actionsMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
          className: _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].Actions,
          onClick: stopPropagation
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Box_Box_js__WEBPACK_IMPORTED_MODULE_12__.Box, {
          position: "absolute",
          insetBlockStart: "400",
          insetInlineEnd: "500"
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_6__.ButtonGroup, {
          variant: "segmented"
        }, (0,_Button_utils_js__WEBPACK_IMPORTED_MODULE_7__.buttonsFrom)(shortcutActions, {
          size: 'slim'
        }))));
      }
    }
    const containerMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Box_Box_js__WEBPACK_IMPORTED_MODULE_12__.Box, {
      id: this.props.id,
      position: "relative",
      paddingInlineStart: "300",
      paddingInlineEnd: "300",
      paddingBlockStart: "300",
      paddingBlockEnd: "300",
      zIndex: "var(--pc-resource-item-content-stacking-order)"
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_InlineGrid_InlineGrid_js__WEBPACK_IMPORTED_MODULE_13__.InlineGrid, {
      columns: {
        xs: '1fr auto'
      }
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_InlineGrid_InlineGrid_js__WEBPACK_IMPORTED_MODULE_13__.InlineGrid, {
      columns: {
        xs: media || selectable ? 'auto 1fr' : '1fr'
      },
      gap: "300"
    }, ownedMarkup, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_InlineStack_InlineStack_js__WEBPACK_IMPORTED_MODULE_4__.InlineStack, {
      blockAlign: getAlignment(verticalAlignment)
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Box_Box_js__WEBPACK_IMPORTED_MODULE_12__.Box, {
      width: "100%",
      padding: "0"
    }, children))), actionsMarkup, disclosureMarkup));
    const tabIndex = loading ? -1 : 0;
    const ariaLabel = accessibilityLabel || i18n.translate('Polaris.ResourceList.Item.viewItem', {
      itemName: name || resourceName && resourceName.singular || ''
    });
    const accessibleMarkup = url ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(UseId, null, id => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_UnstyledLink_UnstyledLink_js__WEBPACK_IMPORTED_MODULE_14__.UnstyledLink, {
      "aria-describedby": this.props.id,
      "aria-label": ariaLabel,
      className: _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].Link,
      url: url,
      external: external,
      tabIndex: tabIndex,
      id: id,
      ref: this.overlayRef
    })) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("button", {
      className: _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].Button,
      "aria-label": ariaLabel,
      "aria-controls": ariaControls,
      "aria-expanded": ariaExpanded,
      onClick: this.handleClick,
      tabIndex: tabIndex,
      ref: this.buttonOverlay
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
      className: listItemClassName,
      "data-href": dataHref
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: _ResourceItem_css_js__WEBPACK_IMPORTED_MODULE_2__["default"].ItemWrapper
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      ref: this.setNode,
      className: className,
      onClick: disabled ? () => {} : this.handleClick,
      onFocus: this.handleFocus,
      onBlur: this.handleBlur,
      onKeyUp: this.handleKeyUp,
      onMouseOver: onMouseOver,
      onMouseOut: this.handleMouseOut,
      "data-href": url
    }, disabled ? null : accessibleMarkup, containerMarkup)));
  }
}
function noop() {}
function stopPropagation(event) {
  event.stopPropagation();
}
function isSelected(id, selectedItems) {
  return Boolean(selectedItems && (Array.isArray(selectedItems) && selectedItems.includes(id) || selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_15__.SELECT_ALL_ITEMS));
}
function ResourceItem(props) {
  const breakpoints = (0,_utilities_breakpoints_js__WEBPACK_IMPORTED_MODULE_16__.useBreakpoints)();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(BaseResourceItem, Object.assign({}, props, {
    breakpoints: breakpoints,
    context: (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_17__.ResourceListContext),
    i18n: (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_18__.useI18n)()
  }));
}
function getAlignment(alignment) {
  switch (alignment) {
    case 'leading':
      return 'start';
    case 'trailing':
      return 'end';
    case 'center':
      return 'center';
    case 'fill':
      return 'stretch';
    case 'baseline':
      return 'baseline';
    default:
      return 'start';
  }
}
function UseId(props) {
  const id = (0,react__WEBPACK_IMPORTED_MODULE_0__.useId)();
  return props.children(id);
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/ResourceList/ResourceList.css.js":
/*!*********************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/ResourceList/ResourceList.css.js ***!
  \*********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ styles)
/* harmony export */ });
var styles = {
  "FiltersWrapper": "Polaris-ResourceList__FiltersWrapper",
  "ResourceListWrapper": "Polaris-ResourceList__ResourceListWrapper",
  "ResourceList": "Polaris-ResourceList",
  "HeaderOuterWrapper": "Polaris-ResourceList__HeaderOuterWrapper",
  "BulkActionsWrapper": "Polaris-ResourceList__BulkActionsWrapper",
  "HeaderWrapper-disabled": "Polaris-ResourceList__HeaderWrapper--disabled",
  "HeaderWrapper-overlay": "Polaris-ResourceList__HeaderWrapper--overlay",
  "HeaderWrapper": "Polaris-ResourceList__HeaderWrapper",
  "HeaderWrapper-isSticky": "Polaris-ResourceList__HeaderWrapper--isSticky",
  "HeaderContentWrapper": "Polaris-ResourceList__HeaderContentWrapper",
  "HeaderWrapper-inSelectMode": "Polaris-ResourceList__HeaderWrapper--inSelectMode",
  "SortWrapper": "Polaris-ResourceList__SortWrapper",
  "AlternateToolWrapper": "Polaris-ResourceList__AlternateToolWrapper",
  "HeaderWrapper-hasSelect": "Polaris-ResourceList__HeaderWrapper--hasSelect",
  "HeaderWrapper-hasAlternateTool": "Polaris-ResourceList__HeaderWrapper--hasAlternateTool",
  "HeaderWrapper-hasSort": "Polaris-ResourceList__HeaderWrapper--hasSort",
  "HeaderTitleWrapper": "Polaris-ResourceList__HeaderTitleWrapper",
  "SelectAllActionsWrapper": "Polaris-ResourceList__SelectAllActionsWrapper",
  "SelectAllActionsWrapperSticky": "Polaris-ResourceList__SelectAllActionsWrapperSticky",
  "SelectAllActionsWrapperAtEnd": "Polaris-ResourceList__SelectAllActionsWrapperAtEnd",
  "SelectAllActionsWrapperAtEndAppear": "Polaris-ResourceList__SelectAllActionsWrapperAtEndAppear",
  "BulkActionsWrapperVisible": "Polaris-ResourceList__BulkActionsWrapperVisible",
  "PaginationWrapper": "Polaris-ResourceList__PaginationWrapper",
  "CheckableButtonWrapper": "Polaris-ResourceList__CheckableButtonWrapper",
  "SelectButtonWrapper": "Polaris-ResourceList__SelectButtonWrapper",
  "EmptySearchResultWrapper": "Polaris-ResourceList__EmptySearchResultWrapper",
  "ItemWrapper": "Polaris-ResourceList__ItemWrapper",
  "ItemWrapper-isLoading": "Polaris-ResourceList__ItemWrapper--isLoading",
  "SpinnerContainer": "Polaris-ResourceList__SpinnerContainer",
  "LoadingOverlay": "Polaris-ResourceList__LoadingOverlay",
  "DisabledPointerEvents": "Polaris-ResourceList__DisabledPointerEvents",
  "disableTextSelection": "Polaris-ResourceList--disableTextSelection"
};




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/ResourceList/ResourceList.js":
/*!*****************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/ResourceList/ResourceList.js ***!
  \*****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ResourceList: () => (/* binding */ ResourceList)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/CheckboxIcon.svg.mjs");
/* harmony import */ var _shopify_polaris_tokens__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @shopify/polaris-tokens */ "./node_modules/@shopify/polaris-tokens/dist/esm/src/utils.mjs");
/* harmony import */ var _shopify_polaris_tokens__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris-tokens */ "./node_modules/@shopify/polaris-tokens/dist/esm/build/index.mjs");
/* harmony import */ var _utilities_debounce_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../utilities/debounce.js */ "./node_modules/@shopify/polaris/build/esm/utilities/debounce.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/build/esm/utilities/css.js");
/* harmony import */ var _utilities_components_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../utilities/components.js */ "./node_modules/@shopify/polaris/build/esm/utilities/components.js");
/* harmony import */ var _utilities_use_lazy_ref_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../utilities/use-lazy-ref.js */ "./node_modules/@shopify/polaris/build/esm/utilities/use-lazy-ref.js");
/* harmony import */ var _utilities_use_event_listener_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../utilities/use-event-listener.js */ "./node_modules/@shopify/polaris/build/esm/utilities/use-event-listener.js");
/* harmony import */ var _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ./ResourceList.css.js */ "./node_modules/@shopify/polaris/build/esm/components/ResourceList/ResourceList.css.js");
/* harmony import */ var _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../../utilities/resource-list/types.js */ "./node_modules/@shopify/polaris/build/esm/utilities/resource-list/types.js");
/* harmony import */ var _Select_Select_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../Select/Select.js */ "./node_modules/@shopify/polaris/build/esm/components/Select/Select.js");
/* harmony import */ var _ResourceItem_ResourceItem_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../ResourceItem/ResourceItem.js */ "./node_modules/@shopify/polaris/build/esm/components/ResourceItem/ResourceItem.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/build/esm/utilities/i18n/hooks.js");
/* harmony import */ var _Text_Text_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../Text/Text.js */ "./node_modules/@shopify/polaris/build/esm/components/Text/Text.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ../Button/Button.js */ "./node_modules/@shopify/polaris/build/esm/components/Button/Button.js");
/* harmony import */ var _CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! ../CheckableButton/CheckableButton.js */ "./node_modules/@shopify/polaris/build/esm/components/CheckableButton/CheckableButton.js");
/* harmony import */ var _Sticky_Sticky_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! ../Sticky/Sticky.js */ "./node_modules/@shopify/polaris/build/esm/components/Sticky/Sticky.js");
/* harmony import */ var _EmptySearchResult_EmptySearchResult_js__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(/*! ../EmptySearchResult/EmptySearchResult.js */ "./node_modules/@shopify/polaris/build/esm/components/EmptySearchResult/EmptySearchResult.js");
/* harmony import */ var _Spinner_Spinner_js__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(/*! ../Spinner/Spinner.js */ "./node_modules/@shopify/polaris/build/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Pagination_Pagination_js__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(/*! ../Pagination/Pagination.js */ "./node_modules/@shopify/polaris/build/esm/components/Pagination/Pagination.js");
/* harmony import */ var _utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(/*! ../../utilities/resource-list/context.js */ "./node_modules/@shopify/polaris/build/esm/utilities/resource-list/context.js");
/* harmony import */ var _BulkActions_BulkActions_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../BulkActions/BulkActions.js */ "./node_modules/@shopify/polaris/build/esm/components/BulkActions/BulkActions.js");























const SMALL_SPINNER_HEIGHT = 28;
const LARGE_SPINNER_HEIGHT = 45;
function getAllItemsOnPage(items, idForItem) {
  return items.map((item, index) => {
    return idForItem(item, index);
  });
}
const isBreakpointsXS = () => {
  return typeof window === 'undefined' ? false : window.innerWidth < parseFloat((0,_shopify_polaris_tokens__WEBPACK_IMPORTED_MODULE_1__.toPx)(_shopify_polaris_tokens__WEBPACK_IMPORTED_MODULE_2__.themeDefault.breakpoints['breakpoints-sm']) ?? '');
};
function defaultIdForItem(item, index) {
  return Object.prototype.hasOwnProperty.call(item, 'id') ? item.id : index.toString();
}
function ResourceList({
  items,
  filterControl,
  flushFilters,
  emptyState,
  emptySearchState,
  resourceName: resourceNameProp,
  promotedBulkActions,
  bulkActions,
  selectedItems = [],
  isFiltered,
  selectable,
  hasMoreItems,
  loading,
  headerContent,
  showHeader,
  totalItemsCount,
  sortValue,
  sortOptions,
  alternateTool,
  onSortChange,
  onSelectionChange,
  renderItem,
  idForItem = defaultIdForItem,
  resolveItemId,
  pagination
}) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_3__.useI18n)();
  const [selectMode, setSelectMode] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(Boolean(selectedItems && selectedItems.length > 0));
  const [loadingPosition, setLoadingPositionState] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0);
  const [lastSelected, setLastSelected] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)();
  const [smallScreen, setSmallScreen] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(isBreakpointsXS());
  const forceUpdate = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)((x = 0) => x + 1, 0)[1];
  const checkableButtonRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  const defaultResourceName = (0,_utilities_use_lazy_ref_js__WEBPACK_IMPORTED_MODULE_4__.useLazyRef)(() => ({
    singular: i18n.translate('Polaris.ResourceList.defaultItemSingular'),
    plural: i18n.translate('Polaris.ResourceList.defaultItemPlural')
  }));
  const listRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  const handleSelectMode = selectMode => {
    setSelectMode(selectMode);
    if (!selectMode && onSelectionChange) {
      onSelectionChange([]);
    }
  };
  const handleResize = (0,_utilities_debounce_js__WEBPACK_IMPORTED_MODULE_5__.debounce)(() => {
    const newSmallScreen = isBreakpointsXS();
    if (selectedItems && selectedItems.length === 0 && selectMode && !newSmallScreen) {
      handleSelectMode(false);
    }
    if (smallScreen !== newSmallScreen) {
      setSmallScreen(newSmallScreen);
    }
  }, 50, {
    leading: true,
    trailing: true,
    maxWait: 50
  });
  (0,_utilities_use_event_listener_js__WEBPACK_IMPORTED_MODULE_6__.useEventListener)('resize', handleResize);
  const isSelectable = Boolean(promotedBulkActions && promotedBulkActions.length > 0 || bulkActions && bulkActions.length > 0 || selectable) && !smallScreen;
  const selectAllSelectState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    let selectState = 'indeterminate';
    if (!selectedItems || Array.isArray(selectedItems) && selectedItems.length === 0) {
      selectState = false;
    } else if (selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__.SELECT_ALL_ITEMS || Array.isArray(selectedItems) && selectedItems.length === items.length) {
      selectState = true;
    }
    return selectState;
  }, [items.length, selectedItems]);
  const resourceName = resourceNameProp ? resourceNameProp : defaultResourceName.current;
  const headerTitle = () => {
    const itemsCount = items.length;
    const resource = !loading && (!totalItemsCount && itemsCount === 1 || totalItemsCount === 1) ? resourceName.singular : resourceName.plural;
    if (loading) {
      return i18n.translate('Polaris.ResourceList.loading', {
        resource
      });
    } else if (totalItemsCount) {
      return i18n.translate('Polaris.ResourceList.showingTotalCount', {
        itemsCount,
        totalItemsCount,
        resource
      });
    } else if (headerContent) {
      return headerContent;
    } else {
      return i18n.translate('Polaris.ResourceList.showing', {
        itemsCount,
        resource
      });
    }
  };
  const [selectedItemsCount, setSelectedItemsCount] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__.SELECT_ALL_ITEMS ? `${items.length}+` : selectedItems.length);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__.SELECT_ALL_ITEMS || selectedItems.length > 0) {
      setSelectedItemsCount(selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__.SELECT_ALL_ITEMS ? `${items.length}+` : selectedItems.length);
    }
  }, [selectedItems, items.length]);
  const selectAllActionsLabel = i18n.translate('Polaris.ResourceList.selected', {
    selectedItemsCount
  });
  const bulkActionsAccessibilityLabel = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    const selectedItemsCount = selectedItems.length;
    const totalItemsCount = items.length;
    const allSelected = selectedItemsCount === totalItemsCount;
    if (totalItemsCount === 1 && allSelected) {
      return i18n.translate('Polaris.ResourceList.a11yCheckboxDeselectAllSingle', {
        resourceNameSingular: resourceName.singular
      });
    } else if (totalItemsCount === 1) {
      return i18n.translate('Polaris.ResourceList.a11yCheckboxSelectAllSingle', {
        resourceNameSingular: resourceName.singular
      });
    } else if (allSelected) {
      return i18n.translate('Polaris.ResourceList.a11yCheckboxDeselectAllMultiple', {
        itemsLength: items.length,
        resourceNamePlural: resourceName.plural
      });
    } else {
      return i18n.translate('Polaris.ResourceList.a11yCheckboxSelectAllMultiple', {
        itemsLength: items.length,
        resourceNamePlural: resourceName.plural
      });
    }
  }, [i18n, items.length, resourceName.singular, resourceName.plural, selectedItems.length]);
  const paginatedSelectAllText = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    if (!isSelectable || !hasMoreItems) {
      return;
    }
    if (selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__.SELECT_ALL_ITEMS) {
      return i18n.translate(isFiltered ? 'Polaris.ResourceList.allFilteredItemsSelected' : 'Polaris.ResourceList.allItemsSelected', {
        itemsLength: items.length,
        resourceNamePlural: resourceName.plural
      });
    }
  }, [hasMoreItems, i18n, isFiltered, isSelectable, items, resourceName.plural, selectedItems]);
  const handleSelectAllItemsInStore = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    const newlySelectedItems = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__.SELECT_ALL_ITEMS ? getAllItemsOnPage(items, idForItem) : _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__.SELECT_ALL_ITEMS;
    if (onSelectionChange) {
      onSelectionChange(newlySelectedItems);
    }
  }, [idForItem, items, onSelectionChange, selectedItems]);
  const paginatedSelectAllAction = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    if (!isSelectable || !hasMoreItems) {
      return;
    }
    const actionText = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__.SELECT_ALL_ITEMS ? i18n.translate('Polaris.Common.undo') : i18n.translate(isFiltered ? 'Polaris.ResourceList.selectAllFilteredItems' : 'Polaris.ResourceList.selectAllItems', {
      itemsLength: items.length,
      resourceNamePlural: resourceName.plural
    });
    return {
      content: actionText,
      onAction: handleSelectAllItemsInStore
    };
  }, [handleSelectAllItemsInStore, hasMoreItems, i18n, isFiltered, isSelectable, items.length, resourceName.plural, selectedItems]);
  const emptySearchResultText = {
    title: i18n.translate('Polaris.ResourceList.emptySearchResultTitle', {
      resourceNamePlural: resourceName.plural
    }),
    description: i18n.translate('Polaris.ResourceList.emptySearchResultDescription')
  };
  const setLoadingPosition = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    if (listRef.current != null) {
      if (typeof window === 'undefined') {
        return;
      }
      const overlay = listRef.current.getBoundingClientRect();
      const viewportHeight = Math.max(document.documentElement ? document.documentElement.clientHeight : 0, window.innerHeight || 0);
      const overflow = viewportHeight - overlay.height;
      const spinnerHeight = items.length === 1 ? SMALL_SPINNER_HEIGHT : LARGE_SPINNER_HEIGHT;
      const spinnerPosition = overflow > 0 ? (overlay.height - spinnerHeight) / 2 : (viewportHeight - overlay.top - spinnerHeight) / 2;
      setLoadingPositionState(spinnerPosition);
    }
  }, [listRef, items.length]);
  const itemsExist = items.length > 0;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (loading) {
      setLoadingPosition();
    }
  }, [loading, setLoadingPosition]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (selectedItems && selectedItems.length > 0 && !selectMode) {
      setSelectMode(true);
    }
    if ((!selectedItems || selectedItems.length === 0) && !isBreakpointsXS()) {
      setSelectMode(false);
    }
  }, [selectedItems, selectMode]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    forceUpdate();
  }, [forceUpdate, items]);
  const renderItemWithId = (item, index) => {
    const id = idForItem(item, index);
    const itemContent = renderItem(item, id, index);
    if ( true && !(0,_utilities_components_js__WEBPACK_IMPORTED_MODULE_8__.isElementOfType)(itemContent, _ResourceItem_ResourceItem_js__WEBPACK_IMPORTED_MODULE_9__.ResourceItem)) {
      // eslint-disable-next-line no-console
      console.warn('<ResourceList /> renderItem function should return a <ResourceItem />.');
    }
    return itemContent;
  };
  const handleMultiSelectionChange = (lastSelected, currentSelected, resolveItemId) => {
    const min = Math.min(lastSelected, currentSelected);
    const max = Math.max(lastSelected, currentSelected);
    return items.slice(min, max + 1).map(resolveItemId);
  };
  const handleSelectionChange = (selected, id, sortOrder, shiftKey) => {
    if (selectedItems == null || onSelectionChange == null) {
      return;
    }
    let newlySelectedItems = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__.SELECT_ALL_ITEMS ? getAllItemsOnPage(items, idForItem) : [...selectedItems];
    if (sortOrder !== undefined) {
      setLastSelected(sortOrder);
    }
    const lastSelectedFromState = lastSelected;
    let selectedIds = [id];
    if (shiftKey && lastSelectedFromState != null && sortOrder !== undefined && resolveItemId) {
      selectedIds = handleMultiSelectionChange(lastSelectedFromState, sortOrder, resolveItemId);
    }
    newlySelectedItems = [...new Set([...newlySelectedItems, ...selectedIds])];
    if (!selected) {
      for (const selectedId of selectedIds) {
        newlySelectedItems.splice(newlySelectedItems.indexOf(selectedId), 1);
      }
    }
    if (newlySelectedItems.length === 0 && !isBreakpointsXS()) {
      handleSelectMode(false);
    } else if (newlySelectedItems.length > 0) {
      handleSelectMode(true);
    }
    if (onSelectionChange) {
      onSelectionChange(newlySelectedItems);
    }
  };
  const handleToggleAll = () => {
    let newlySelectedItems;
    if (Array.isArray(selectedItems) && selectedItems.length === items.length || selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_7__.SELECT_ALL_ITEMS) {
      newlySelectedItems = [];
    } else {
      newlySelectedItems = items.map((item, index) => {
        return idForItem(item, index);
      });
    }
    if (newlySelectedItems.length === 0 && !isBreakpointsXS()) {
      handleSelectMode(false);
    } else if (newlySelectedItems.length > 0) {
      handleSelectMode(true);
    }
    if (onSelectionChange) {
      onSelectionChange(newlySelectedItems);
    }

    // setTimeout ensures execution after the Transition on BulkActions
    setTimeout(() => {
      checkableButtonRef?.current?.focus();
    }, 0);
  };
  const bulkActionClassNames = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_10__.classNames)(_ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].BulkActionsWrapper, selectMode && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].BulkActionsWrapperVisible);
  const bulkActionsMarkup = isSelectable ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: bulkActionClassNames
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_BulkActions_BulkActions_js__WEBPACK_IMPORTED_MODULE_12__.BulkActions, {
    selectMode: selectMode,
    onSelectModeToggle: handleSelectMode,
    label: selectAllActionsLabel,
    paginatedSelectAllAction: paginatedSelectAllAction,
    paginatedSelectAllText: paginatedSelectAllText,
    promotedActions: promotedBulkActions,
    actions: bulkActions,
    disabled: loading,
    accessibilityLabel: bulkActionsAccessibilityLabel,
    selected: selectAllSelectState,
    onToggleAll: handleToggleAll,
    ref: checkableButtonRef,
    buttonSize: "medium"
  })) : null;
  const filterControlMarkup = filterControl ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_10__.classNames)(!flushFilters && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].FiltersWrapper)
  }, filterControl) : null;
  const sortingSelectMarkup = sortOptions && sortOptions.length > 0 && !alternateTool ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].SortWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Select_Select_js__WEBPACK_IMPORTED_MODULE_13__.Select, {
    label: i18n.translate('Polaris.ResourceList.sortingLabel'),
    labelInline: !smallScreen,
    labelHidden: smallScreen,
    options: sortOptions,
    onChange: onSortChange,
    value: sortValue,
    disabled: selectMode
  })) : null;
  const alternateToolMarkup = alternateTool && !sortingSelectMarkup ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].AlternateToolWrapper
  }, alternateTool) : null;
  const headerTitleMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].HeaderTitleWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Text_Text_js__WEBPACK_IMPORTED_MODULE_14__.Text, {
    as: "span",
    variant: "bodyMd"
  }, headerTitle()));
  const selectButtonMarkup = isSelectable ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].SelectButtonWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_15__.Button, {
    disabled: selectMode,
    icon: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_16__.S,
    onClick: () => handleSelectMode(true)
  }, i18n.translate('Polaris.ResourceList.selectButtonText'))) : null;
  const checkableButtonMarkup = isSelectable ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].CheckableButtonWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_17__.CheckableButton, {
    accessibilityLabel: bulkActionsAccessibilityLabel,
    label: headerTitle(),
    onToggleAll: handleToggleAll,
    disabled: loading,
    ref: checkableButtonRef,
    selected: selectAllSelectState
  })) : null;
  const needsHeader = isSelectable || sortOptions && sortOptions.length > 0 || alternateTool;
  const headerWrapperOverlay = loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"]['HeaderWrapper-overlay']
  }) : null;
  const showEmptyState = emptyState && !itemsExist && !loading;
  const showEmptySearchState = !showEmptyState && filterControl && !itemsExist && !loading;
  const headerMarkup = !showEmptyState && showHeader !== false && !showEmptySearchState && (showHeader || needsHeader) && listRef.current && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].HeaderOuterWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Sticky_Sticky_js__WEBPACK_IMPORTED_MODULE_18__.Sticky, {
    boundingElement: listRef.current
  }, isSticky => {
    const headerClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_10__.classNames)(_ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].HeaderWrapper, sortOptions && sortOptions.length > 0 && !alternateTool && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"]['HeaderWrapper-hasSort'], alternateTool && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"]['HeaderWrapper-hasAlternateTool'], isSelectable && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"]['HeaderWrapper-hasSelect'], loading && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"]['HeaderWrapper-disabled'], isSelectable && selectMode && bulkActionsMarkup && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"]['HeaderWrapper-inSelectMode'], isSticky && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"]['HeaderWrapper-isSticky']);
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: headerClassName
    }, headerWrapperOverlay, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].HeaderContentWrapper
    }, headerTitleMarkup, checkableButtonMarkup, alternateToolMarkup, sortingSelectMarkup, selectButtonMarkup), bulkActionsMarkup);
  }));
  const emptySearchStateMarkup = showEmptySearchState ? emptySearchState || /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].EmptySearchResultWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_EmptySearchResult_EmptySearchResult_js__WEBPACK_IMPORTED_MODULE_19__.EmptySearchResult, Object.assign({}, emptySearchResultText, {
    withIllustration: true
  }))) : null;
  const emptyStateMarkup = showEmptyState ? emptyState : null;
  const defaultTopPadding = 8;
  const topPadding = loadingPosition > 0 ? loadingPosition : defaultTopPadding;
  const spinnerStyle = {
    paddingTop: `${topPadding}px`
  };
  const spinnerSize = items.length < 2 ? 'small' : 'large';
  const loadingOverlay = loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].SpinnerContainer,
    style: spinnerStyle
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Spinner_Spinner_js__WEBPACK_IMPORTED_MODULE_20__.Spinner, {
    size: spinnerSize,
    accessibilityLabel: "Items are loading"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("li", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].LoadingOverlay
  })) : null;
  const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_10__.classNames)(_ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].ItemWrapper, loading && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"]['ItemWrapper-isLoading']);
  const loadingWithoutItemsMarkup = loading && !itemsExist ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className,
    tabIndex: -1
  }, loadingOverlay) : null;
  const resourceListClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_10__.classNames)(_ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].ResourceList, loading && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].disabledPointerEvents, selectMode && _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].disableTextSelection);
  const listMarkup = itemsExist ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("ul", {
    className: resourceListClassName,
    ref: listRef,
    "aria-live": "polite",
    "aria-busy": loading
  }, loadingOverlay, react__WEBPACK_IMPORTED_MODULE_0__.Children.toArray(items.map(renderItemWithId))) : null;
  const paginationMarkup = pagination ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].PaginationWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Pagination_Pagination_js__WEBPACK_IMPORTED_MODULE_21__.Pagination, Object.assign({
    type: "table"
  }, pagination))) : null;

  // This is probably a legit error but I don't have the time to refactor this
  // eslint-disable-next-line react/jsx-no-constructed-context-values
  const context = {
    selectable: isSelectable,
    selectedItems,
    selectMode,
    hasBulkActions: Boolean(bulkActions),
    resourceName,
    loading,
    onSelectionChange: handleSelectionChange
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_22__.ResourceListContext.Provider, {
    value: context
  }, filterControlMarkup, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _ResourceList_css_js__WEBPACK_IMPORTED_MODULE_11__["default"].ResourceListWrapper
  }, headerMarkup, listMarkup, emptySearchStateMarkup, emptyStateMarkup, loadingWithoutItemsMarkup, paginationMarkup));
}
ResourceList.Item = _ResourceItem_ResourceItem_js__WEBPACK_IMPORTED_MODULE_9__.ResourceItem;




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/Select/Select.css.js":
/*!*********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/Select/Select.css.js ***!
  \*********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ styles)
/* harmony export */ });
var styles = {
  "Select": "Polaris-Select",
  "disabled": "Polaris-Select--disabled",
  "error": "Polaris-Select--error",
  "Backdrop": "Polaris-Select__Backdrop",
  "Input": "Polaris-Select__Input",
  "Content": "Polaris-Select__Content",
  "InlineLabel": "Polaris-Select__InlineLabel",
  "Icon": "Polaris-Select__Icon",
  "SelectedOption": "Polaris-Select__SelectedOption",
  "Prefix": "Polaris-Select__Prefix",
  "hover": "Polaris-Select--hover",
  "toneMagic": "Polaris-Select--toneMagic"
};




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/Select/Select.js":
/*!*****************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/Select/Select.js ***!
  \*****************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Select: () => (/* binding */ Select)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/SelectIcon.svg.mjs");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/build/esm/utilities/css.js");
/* harmony import */ var _utilities_use_toggle_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/use-toggle.js */ "./node_modules/@shopify/polaris/build/esm/utilities/use-toggle.js");
/* harmony import */ var _Select_css_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./Select.css.js */ "./node_modules/@shopify/polaris/build/esm/components/Select/Select.css.js");
/* harmony import */ var _Icon_Icon_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../Icon/Icon.js */ "./node_modules/@shopify/polaris/build/esm/components/Icon/Icon.js");
/* harmony import */ var _Labelled_Labelled_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../Labelled/Labelled.js */ "./node_modules/@shopify/polaris/build/esm/components/Labelled/Labelled.js");
/* harmony import */ var _Box_Box_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../Box/Box.js */ "./node_modules/@shopify/polaris/build/esm/components/Box/Box.js");
/* harmony import */ var _Text_Text_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../Text/Text.js */ "./node_modules/@shopify/polaris/build/esm/components/Text/Text.js");










const PLACEHOLDER_VALUE = '';
function Select({
  options: optionsProp,
  label,
  labelAction,
  labelHidden: labelHiddenProp,
  labelInline,
  disabled,
  helpText,
  placeholder,
  id: idProp,
  name,
  value = PLACEHOLDER_VALUE,
  error,
  onChange,
  onFocus,
  onBlur,
  requiredIndicator,
  tone
}) {
  const {
    value: focused,
    toggle: toggleFocused
  } = (0,_utilities_use_toggle_js__WEBPACK_IMPORTED_MODULE_1__.useToggle)(false);
  const uniqId = (0,react__WEBPACK_IMPORTED_MODULE_0__.useId)();
  const id = idProp ?? uniqId;
  const labelHidden = labelInline ? true : labelHiddenProp;
  const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_2__.classNames)(_Select_css_js__WEBPACK_IMPORTED_MODULE_3__["default"].Select, error && _Select_css_js__WEBPACK_IMPORTED_MODULE_3__["default"].error, tone && _Select_css_js__WEBPACK_IMPORTED_MODULE_3__["default"][(0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_2__.variationName)('tone', tone)], disabled && _Select_css_js__WEBPACK_IMPORTED_MODULE_3__["default"].disabled);
  const handleFocus = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(event => {
    toggleFocused();
    onFocus?.(event);
  }, [onFocus, toggleFocused]);
  const handleBlur = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(event => {
    toggleFocused();
    onBlur?.(event);
  }, [onBlur, toggleFocused]);
  const handleChange = onChange ? event => onChange(event.currentTarget.value, id) : undefined;
  const describedBy = [];
  if (helpText) {
    describedBy.push((0,_Labelled_Labelled_js__WEBPACK_IMPORTED_MODULE_4__.helpTextID)(id));
  }
  if (error) {
    describedBy.push(`${id}Error`);
  }
  const options = optionsProp || [];
  let normalizedOptions = options.map(normalizeOption);
  if (placeholder) {
    normalizedOptions = [{
      label: placeholder,
      value: PLACEHOLDER_VALUE,
      disabled: true
    }, ...normalizedOptions];
  }
  const inlineLabelMarkup = labelInline && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Box_Box_js__WEBPACK_IMPORTED_MODULE_5__.Box, {
    paddingInlineEnd: "100"
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Text_Text_js__WEBPACK_IMPORTED_MODULE_6__.Text, {
    as: "span",
    variant: "bodyMd",
    tone: tone && tone === 'magic' && !focused ? 'magic-subdued' : 'subdued',
    truncate: true
  }, label));
  const selectedOption = getSelectedOption(normalizedOptions, value);
  const prefixMarkup = selectedOption.prefix && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _Select_css_js__WEBPACK_IMPORTED_MODULE_3__["default"].Prefix
  }, selectedOption.prefix);
  const contentMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _Select_css_js__WEBPACK_IMPORTED_MODULE_3__["default"].Content,
    "aria-hidden": true,
    "aria-disabled": disabled
  }, inlineLabelMarkup, prefixMarkup, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: _Select_css_js__WEBPACK_IMPORTED_MODULE_3__["default"].SelectedOption
  }, selectedOption.label), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("span", {
    className: _Select_css_js__WEBPACK_IMPORTED_MODULE_3__["default"].Icon
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Icon_Icon_js__WEBPACK_IMPORTED_MODULE_7__.Icon, {
    source: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_8__.S
  })));
  const optionsMarkup = normalizedOptions.map(renderOption);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Labelled_Labelled_js__WEBPACK_IMPORTED_MODULE_4__.Labelled, {
    id: id,
    label: label,
    error: error,
    action: labelAction,
    labelHidden: labelHidden,
    helpText: helpText,
    requiredIndicator: requiredIndicator,
    disabled: disabled
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: className
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("select", {
    id: id,
    name: name,
    value: value,
    className: _Select_css_js__WEBPACK_IMPORTED_MODULE_3__["default"].Input,
    disabled: disabled,
    onFocus: handleFocus,
    onBlur: handleBlur,
    onChange: handleChange,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy.length ? describedBy.join(' ') : undefined,
    "aria-required": requiredIndicator
  }, optionsMarkup), contentMarkup, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
    className: _Select_css_js__WEBPACK_IMPORTED_MODULE_3__["default"].Backdrop
  })));
}
function isString(option) {
  return typeof option === 'string';
}
function isGroup(option) {
  return typeof option === 'object' && 'options' in option && option.options != null;
}
function normalizeStringOption(option) {
  return {
    label: option,
    value: option
  };
}

/**
 * Converts a string option (and each string option in a Group) into
 * an Option object.
 */
function normalizeOption(option) {
  if (isString(option)) {
    return normalizeStringOption(option);
  } else if (isGroup(option)) {
    const {
      title,
      options
    } = option;
    return {
      title,
      options: options.map(option => {
        return isString(option) ? normalizeStringOption(option) : option;
      })
    };
  }
  return option;
}

/**
 * Gets the text to display in the UI, for the currently selected option
 */
function getSelectedOption(options, value) {
  const flatOptions = flattenOptions(options);
  let selectedOption = flatOptions.find(option => value === option.value);
  if (selectedOption === undefined) {
    // Get the first visible option (not the hidden placeholder)
    selectedOption = flatOptions.find(option => !option.hidden);
  }
  return selectedOption || {
    value: '',
    label: ''
  };
}

/**
 * Ungroups an options array
 */
function flattenOptions(options) {
  let flatOptions = [];
  options.forEach(optionOrGroup => {
    if (isGroup(optionOrGroup)) {
      flatOptions = flatOptions.concat(optionOrGroup.options);
    } else {
      flatOptions.push(optionOrGroup);
    }
  });
  return flatOptions;
}
function renderSingleOption(option) {
  const {
    value,
    label,
    prefix: _prefix,
    key,
    ...rest
  } = option;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("option", Object.assign({
    key: key ?? value,
    value: value
  }, rest), label);
}
function renderOption(optionOrGroup) {
  if (isGroup(optionOrGroup)) {
    const {
      title,
      options
    } = optionOrGroup;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("optgroup", {
      label: title,
      key: title
    }, options.map(renderSingleOption));
  }
  return renderSingleOption(optionOrGroup);
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/components/Sticky/Sticky.js":
/*!*****************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/components/Sticky/Sticky.js ***!
  \*****************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Sticky: () => (/* binding */ Sticky)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _utilities_geometry_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/geometry.js */ "./node_modules/@shopify/polaris/build/esm/utilities/geometry.js");
/* harmony import */ var _utilities_sticky_manager_hooks_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/sticky-manager/hooks.js */ "./node_modules/@shopify/polaris/build/esm/utilities/sticky-manager/hooks.js");




class StickyInner extends react__WEBPACK_IMPORTED_MODULE_0__.Component {
  constructor(...args) {
    super(...args);
    this.state = {
      isSticky: false,
      style: {}
    };
    this.placeHolderNode = null;
    this.stickyNode = null;
    this.setPlaceHolderNode = node => {
      this.placeHolderNode = node;
    };
    this.setStickyNode = node => {
      this.stickyNode = node;
    };
    this.handlePositioning = (stick, top = 0, left = 0, width = 0) => {
      const {
        isSticky
      } = this.state;
      if (stick && !isSticky || !stick && isSticky) {
        this.adjustPlaceHolderNode(stick);
        this.setState({
          isSticky: !isSticky
        }, () => {
          if (this.props.onStickyChange == null) {
            return null;
          }
          this.props.onStickyChange(!isSticky);
          if (this.props.boundingElement == null) {
            return null;
          }
          this.props.boundingElement.toggleAttribute('data-sticky-active');
        });
      }
      const style = stick ? {
        position: 'fixed',
        top,
        left,
        width
      } : {};
      this.setState({
        style
      });
    };
    this.adjustPlaceHolderNode = add => {
      if (this.placeHolderNode && this.stickyNode) {
        this.placeHolderNode.style.paddingBottom = add ? `${(0,_utilities_geometry_js__WEBPACK_IMPORTED_MODULE_1__.getRectForNode)(this.stickyNode).height}px` : '0px';
      }
    };
  }
  componentDidMount() {
    const {
      boundingElement,
      offset = false,
      disableWhenStacked = false,
      stickyManager
    } = this.props;
    if (!this.stickyNode || !this.placeHolderNode) return;
    stickyManager.registerStickyItem({
      stickyNode: this.stickyNode,
      placeHolderNode: this.placeHolderNode,
      handlePositioning: this.handlePositioning,
      offset,
      boundingElement,
      disableWhenStacked
    });
  }
  componentDidUpdate() {
    const {
      boundingElement,
      offset = false,
      disableWhenStacked = false,
      stickyManager
    } = this.props;
    if (!this.stickyNode || !this.placeHolderNode) return;
    const stickyManagerItem = stickyManager.getStickyItem(this.stickyNode);
    const didPropsChange = !stickyManagerItem || boundingElement !== stickyManagerItem.boundingElement || offset !== stickyManagerItem.offset || disableWhenStacked !== stickyManagerItem.disableWhenStacked;
    if (!didPropsChange) return;
    stickyManager.unregisterStickyItem(this.stickyNode);
    stickyManager.registerStickyItem({
      stickyNode: this.stickyNode,
      placeHolderNode: this.placeHolderNode,
      handlePositioning: this.handlePositioning,
      offset,
      boundingElement,
      disableWhenStacked
    });
  }
  componentWillUnmount() {
    const {
      stickyManager
    } = this.props;
    if (!this.stickyNode) return;
    stickyManager.unregisterStickyItem(this.stickyNode);
  }
  render() {
    const {
      style,
      isSticky
    } = this.state;
    const {
      children
    } = this.props;
    const childrenContent = isFunction(children) ? children(isSticky) : children;
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      ref: this.setPlaceHolderNode
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", {
      ref: this.setStickyNode,
      style: style
    }, childrenContent));
  }
}

// This should have a typeguard instead of using Function
// eslint-disable-next-line @typescript-eslint/ban-types
function isFunction(arg) {
  return typeof arg === 'function';
}
function Sticky(props) {
  const stickyManager = (0,_utilities_sticky_manager_hooks_js__WEBPACK_IMPORTED_MODULE_2__.useStickyManager)();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(StickyInner, Object.assign({}, props, {
    stickyManager: stickyManager
  }));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/utilities/listbox/context.js":
/*!******************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/utilities/listbox/context.js ***!
  \******************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ActionContext: () => (/* binding */ ActionContext),
/* harmony export */   ListboxContext: () => (/* binding */ ListboxContext),
/* harmony export */   WithinListboxContext: () => (/* binding */ WithinListboxContext)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);


const ListboxContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)(undefined);
const WithinListboxContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)(false);
const ActionContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)(false);




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/utilities/resource-list/context.js":
/*!************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/utilities/resource-list/context.js ***!
  \************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ResourceListContext: () => (/* binding */ ResourceListContext)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);


// This is internal, but TS throws a build-time error if we don't export it

const ResourceListContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)({});




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/utilities/resource-list/types.js":
/*!**********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/utilities/resource-list/types.js ***!
  \**********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SELECT_ALL_ITEMS: () => (/* binding */ SELECT_ALL_ITEMS)
/* harmony export */ });
const SELECT_ALL_ITEMS = 'All';




/***/ }),

/***/ "./node_modules/@shopify/polaris/build/esm/utilities/sticky-manager/hooks.js":
/*!***********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/build/esm/utilities/sticky-manager/hooks.js ***!
  \***********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   useStickyManager: () => (/* binding */ useStickyManager)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _errors_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../errors.js */ "./node_modules/@shopify/polaris/build/esm/utilities/errors.js");
/* harmony import */ var _context_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./context.js */ "./node_modules/@shopify/polaris/build/esm/utilities/sticky-manager/context.js");




function useStickyManager() {
  const stickyManager = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_context_js__WEBPACK_IMPORTED_MODULE_1__.StickyManagerContext);
  if (!stickyManager) {
    throw new _errors_js__WEBPACK_IMPORTED_MODULE_2__.MissingAppProviderError('No StickyManager was provided.');
  }
  return stickyManager;
}




/***/ }),

/***/ "./resources/js/src/Actions/Carrriers.js":
/*!***********************************************!*\
  !*** ./resources/js/src/Actions/Carrriers.js ***!
  \***********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getProviderCarriers: () => (/* binding */ getProviderCarriers),
/* harmony export */   saveEnabledProviders: () => (/* binding */ saveEnabledProviders)
/* harmony export */ });
/* harmony import */ var _Locations__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _index__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../index */ "./resources/js/src/index.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return e; }; var t, e = {}, r = Object.prototype, n = r.hasOwnProperty, o = Object.defineProperty || function (t, e, r) { t[e] = r.value; }, i = "function" == typeof Symbol ? Symbol : {}, a = i.iterator || "@@iterator", c = i.asyncIterator || "@@asyncIterator", u = i.toStringTag || "@@toStringTag"; function define(t, e, r) { return Object.defineProperty(t, e, { value: r, enumerable: !0, configurable: !0, writable: !0 }), t[e]; } try { define({}, ""); } catch (t) { define = function define(t, e, r) { return t[e] = r; }; } function wrap(t, e, r, n) { var i = e && e.prototype instanceof Generator ? e : Generator, a = Object.create(i.prototype), c = new Context(n || []); return o(a, "_invoke", { value: makeInvokeMethod(t, r, c) }), a; } function tryCatch(t, e, r) { try { return { type: "normal", arg: t.call(e, r) }; } catch (t) { return { type: "throw", arg: t }; } } e.wrap = wrap; var h = "suspendedStart", l = "suspendedYield", f = "executing", s = "completed", y = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var p = {}; define(p, a, function () { return this; }); var d = Object.getPrototypeOf, v = d && d(d(values([]))); v && v !== r && n.call(v, a) && (p = v); var g = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(p); function defineIteratorMethods(t) { ["next", "throw", "return"].forEach(function (e) { define(t, e, function (t) { return this._invoke(e, t); }); }); } function AsyncIterator(t, e) { function invoke(r, o, i, a) { var c = tryCatch(t[r], t, o); if ("throw" !== c.type) { var u = c.arg, h = u.value; return h && "object" == _typeof(h) && n.call(h, "__await") ? e.resolve(h.__await).then(function (t) { invoke("next", t, i, a); }, function (t) { invoke("throw", t, i, a); }) : e.resolve(h).then(function (t) { u.value = t, i(u); }, function (t) { return invoke("throw", t, i, a); }); } a(c.arg); } var r; o(this, "_invoke", { value: function value(t, n) { function callInvokeWithMethodAndArg() { return new e(function (e, r) { invoke(t, n, e, r); }); } return r = r ? r.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(e, r, n) { var o = h; return function (i, a) { if (o === f) throw Error("Generator is already running"); if (o === s) { if ("throw" === i) throw a; return { value: t, done: !0 }; } for (n.method = i, n.arg = a;;) { var c = n.delegate; if (c) { var u = maybeInvokeDelegate(c, n); if (u) { if (u === y) continue; return u; } } if ("next" === n.method) n.sent = n._sent = n.arg;else if ("throw" === n.method) { if (o === h) throw o = s, n.arg; n.dispatchException(n.arg); } else "return" === n.method && n.abrupt("return", n.arg); o = f; var p = tryCatch(e, r, n); if ("normal" === p.type) { if (o = n.done ? s : l, p.arg === y) continue; return { value: p.arg, done: n.done }; } "throw" === p.type && (o = s, n.method = "throw", n.arg = p.arg); } }; } function maybeInvokeDelegate(e, r) { var n = r.method, o = e.iterator[n]; if (o === t) return r.delegate = null, "throw" === n && e.iterator["return"] && (r.method = "return", r.arg = t, maybeInvokeDelegate(e, r), "throw" === r.method) || "return" !== n && (r.method = "throw", r.arg = new TypeError("The iterator does not provide a '" + n + "' method")), y; var i = tryCatch(o, e.iterator, r.arg); if ("throw" === i.type) return r.method = "throw", r.arg = i.arg, r.delegate = null, y; var a = i.arg; return a ? a.done ? (r[e.resultName] = a.value, r.next = e.nextLoc, "return" !== r.method && (r.method = "next", r.arg = t), r.delegate = null, y) : a : (r.method = "throw", r.arg = new TypeError("iterator result is not an object"), r.delegate = null, y); } function pushTryEntry(t) { var e = { tryLoc: t[0] }; 1 in t && (e.catchLoc = t[1]), 2 in t && (e.finallyLoc = t[2], e.afterLoc = t[3]), this.tryEntries.push(e); } function resetTryEntry(t) { var e = t.completion || {}; e.type = "normal", delete e.arg, t.completion = e; } function Context(t) { this.tryEntries = [{ tryLoc: "root" }], t.forEach(pushTryEntry, this), this.reset(!0); } function values(e) { if (e || "" === e) { var r = e[a]; if (r) return r.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) { var o = -1, i = function next() { for (; ++o < e.length;) if (n.call(e, o)) return next.value = e[o], next.done = !1, next; return next.value = t, next.done = !0, next; }; return i.next = i; } } throw new TypeError(_typeof(e) + " is not iterable"); } return GeneratorFunction.prototype = GeneratorFunctionPrototype, o(g, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), o(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, u, "GeneratorFunction"), e.isGeneratorFunction = function (t) { var e = "function" == typeof t && t.constructor; return !!e && (e === GeneratorFunction || "GeneratorFunction" === (e.displayName || e.name)); }, e.mark = function (t) { return Object.setPrototypeOf ? Object.setPrototypeOf(t, GeneratorFunctionPrototype) : (t.__proto__ = GeneratorFunctionPrototype, define(t, u, "GeneratorFunction")), t.prototype = Object.create(g), t; }, e.awrap = function (t) { return { __await: t }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, c, function () { return this; }), e.AsyncIterator = AsyncIterator, e.async = function (t, r, n, o, i) { void 0 === i && (i = Promise); var a = new AsyncIterator(wrap(t, r, n, o), i); return e.isGeneratorFunction(r) ? a : a.next().then(function (t) { return t.done ? t.value : a.next(); }); }, defineIteratorMethods(g), define(g, u, "Generator"), define(g, a, function () { return this; }), define(g, "toString", function () { return "[object Generator]"; }), e.keys = function (t) { var e = Object(t), r = []; for (var n in e) r.push(n); return r.reverse(), function next() { for (; r.length;) { var t = r.pop(); if (t in e) return next.value = t, next.done = !1, next; } return next.done = !0, next; }; }, e.values = values, Context.prototype = { constructor: Context, reset: function reset(e) { if (this.prev = 0, this.next = 0, this.sent = this._sent = t, this.done = !1, this.delegate = null, this.method = "next", this.arg = t, this.tryEntries.forEach(resetTryEntry), !e) for (var r in this) "t" === r.charAt(0) && n.call(this, r) && !isNaN(+r.slice(1)) && (this[r] = t); }, stop: function stop() { this.done = !0; var t = this.tryEntries[0].completion; if ("throw" === t.type) throw t.arg; return this.rval; }, dispatchException: function dispatchException(e) { if (this.done) throw e; var r = this; function handle(n, o) { return a.type = "throw", a.arg = e, r.next = n, o && (r.method = "next", r.arg = t), !!o; } for (var o = this.tryEntries.length - 1; o >= 0; --o) { var i = this.tryEntries[o], a = i.completion; if ("root" === i.tryLoc) return handle("end"); if (i.tryLoc <= this.prev) { var c = n.call(i, "catchLoc"), u = n.call(i, "finallyLoc"); if (c && u) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } else if (c) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); } else { if (!u) throw Error("try statement without catch or finally"); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } } } }, abrupt: function abrupt(t, e) { for (var r = this.tryEntries.length - 1; r >= 0; --r) { var o = this.tryEntries[r]; if (o.tryLoc <= this.prev && n.call(o, "finallyLoc") && this.prev < o.finallyLoc) { var i = o; break; } } i && ("break" === t || "continue" === t) && i.tryLoc <= e && e <= i.finallyLoc && (i = null); var a = i ? i.completion : {}; return a.type = t, a.arg = e, i ? (this.method = "next", this.next = i.finallyLoc, y) : this.complete(a); }, complete: function complete(t, e) { if ("throw" === t.type) throw t.arg; return "break" === t.type || "continue" === t.type ? this.next = t.arg : "return" === t.type ? (this.rval = this.arg = t.arg, this.method = "return", this.next = "end") : "normal" === t.type && e && (this.next = e), y; }, finish: function finish(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.finallyLoc === t) return this.complete(r.completion, r.afterLoc), resetTryEntry(r), y; } }, "catch": function _catch(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.tryLoc === t) { var n = r.completion; if ("throw" === n.type) { var o = n.arg; resetTryEntry(r); } return o; } } throw Error("illegal catch attempt"); }, delegateYield: function delegateYield(e, r, n) { return this.delegate = { iterator: values(e), resultName: r, nextLoc: n }, "next" === this.method && (this.arg = t), y; } }, e; }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }


var getProviderCarriers = function getProviderCarriers(store_url, installed_provider_id) {
  return /*#__PURE__*/function () {
    var _ref = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(dispatch) {
      var _yield$axios$get, data;
      return _regeneratorRuntime().wrap(function _callee$(_context) {
        while (1) switch (_context.prev = _context.next) {
          case 0:
            _context.prev = 0;
            dispatch({
              type: 'GET_CARRIERS_AND_INSTALLED_CARRIERS',
              payload: {
                carriers: null,
                installed_carriers: null
              }
            });
            _context.next = 4;
            return _index__WEBPACK_IMPORTED_MODULE_1__["default"].get('get_prov_car_and_ins_car', {
              params: {
                store_url: store_url,
                installed_provider_id: installed_provider_id
              }
            });
          case 4:
            _yield$axios$get = _context.sent;
            data = _yield$axios$get.data;
            if (!data.error) {
              dispatch({
                type: 'GET_CARRIERS_AND_INSTALLED_CARRIERS',
                payload: data.data
              });
            }
            _context.next = 13;
            break;
          case 9:
            _context.prev = 9;
            _context.t0 = _context["catch"](0);
            console.error(_context.t0);
            dispatch({
              type: 'GET_CARRIERS_AND_INSTALLED_CARRIERS',
              payload: {
                carriers: [],
                installed_carriers: []
              }
            });
          case 13:
          case "end":
            return _context.stop();
        }
      }, _callee, null, [[0, 9]]);
    }));
    return function (_x) {
      return _ref.apply(this, arguments);
    };
  }();
};
var saveEnabledProviders = function saveEnabledProviders(route, installed_provider_id, enabled_carriers, store_url) {
  return /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2(dispatch) {
      var _yield$axios$post, data;
      return _regeneratorRuntime().wrap(function _callee2$(_context2) {
        while (1) switch (_context2.prev = _context2.next) {
          case 0:
            _context2.prev = 0;
            dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_0__.dispatchAlert)(false, null, 'loading'));
            _context2.next = 4;
            return _index__WEBPACK_IMPORTED_MODULE_1__["default"].post("save_enabled_carriers/".concat(route), {
              installed_provider_id: installed_provider_id,
              enabled_carriers: enabled_carriers,
              store_url: store_url
            });
          case 4:
            _yield$axios$post = _context2.sent;
            data = _yield$axios$post.data;
            if (!data.error) {
              dispatch({
                type: 'UPDATE_INSTALLED_CARRIERS',
                payload: enabled_carriers
              });
            }
            dispatch((0,_Locations__WEBPACK_IMPORTED_MODULE_0__.dispatchAlert)(true, data.message, data.error ? 'error' : 'success'));
            _context2.next = 13;
            break;
          case 10:
            _context2.prev = 10;
            _context2.t0 = _context2["catch"](0);
            console.error(_context2.t0);
          case 13:
          case "end":
            return _context2.stop();
        }
      }, _callee2, null, [[0, 10]]);
    }));
    return function (_x2) {
      return _ref2.apply(this, arguments);
    };
  }();
};

/***/ }),

/***/ "./resources/js/src/components/Carriers.js":
/*!*************************************************!*\
  !*** ./resources/js/src/components/Carriers.js ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/build/esm/components/Modal/Modal.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/build/esm/components/ResourceList/ResourceList.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/build/esm/components/Spinner/Spinner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/build/esm/components/ResourceItem/ResourceItem.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/build/esm/components/InlineStack/InlineStack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/build/esm/components/Text/Text.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _components_PageSkeleton__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../components/PageSkeleton */ "./resources/js/src/components/PageSkeleton.js");
/* harmony import */ var _Actions_Carrriers__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../Actions/Carrriers */ "./resources/js/src/Actions/Carrriers.js");
/* harmony import */ var _utils_ModalComponent__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../utils/ModalComponent */ "./resources/js/src/utils/ModalComponent.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return e; }; var t, e = {}, r = Object.prototype, n = r.hasOwnProperty, o = Object.defineProperty || function (t, e, r) { t[e] = r.value; }, i = "function" == typeof Symbol ? Symbol : {}, a = i.iterator || "@@iterator", c = i.asyncIterator || "@@asyncIterator", u = i.toStringTag || "@@toStringTag"; function define(t, e, r) { return Object.defineProperty(t, e, { value: r, enumerable: !0, configurable: !0, writable: !0 }), t[e]; } try { define({}, ""); } catch (t) { define = function define(t, e, r) { return t[e] = r; }; } function wrap(t, e, r, n) { var i = e && e.prototype instanceof Generator ? e : Generator, a = Object.create(i.prototype), c = new Context(n || []); return o(a, "_invoke", { value: makeInvokeMethod(t, r, c) }), a; } function tryCatch(t, e, r) { try { return { type: "normal", arg: t.call(e, r) }; } catch (t) { return { type: "throw", arg: t }; } } e.wrap = wrap; var h = "suspendedStart", l = "suspendedYield", f = "executing", s = "completed", y = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var p = {}; define(p, a, function () { return this; }); var d = Object.getPrototypeOf, v = d && d(d(values([]))); v && v !== r && n.call(v, a) && (p = v); var g = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(p); function defineIteratorMethods(t) { ["next", "throw", "return"].forEach(function (e) { define(t, e, function (t) { return this._invoke(e, t); }); }); } function AsyncIterator(t, e) { function invoke(r, o, i, a) { var c = tryCatch(t[r], t, o); if ("throw" !== c.type) { var u = c.arg, h = u.value; return h && "object" == _typeof(h) && n.call(h, "__await") ? e.resolve(h.__await).then(function (t) { invoke("next", t, i, a); }, function (t) { invoke("throw", t, i, a); }) : e.resolve(h).then(function (t) { u.value = t, i(u); }, function (t) { return invoke("throw", t, i, a); }); } a(c.arg); } var r; o(this, "_invoke", { value: function value(t, n) { function callInvokeWithMethodAndArg() { return new e(function (e, r) { invoke(t, n, e, r); }); } return r = r ? r.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(e, r, n) { var o = h; return function (i, a) { if (o === f) throw Error("Generator is already running"); if (o === s) { if ("throw" === i) throw a; return { value: t, done: !0 }; } for (n.method = i, n.arg = a;;) { var c = n.delegate; if (c) { var u = maybeInvokeDelegate(c, n); if (u) { if (u === y) continue; return u; } } if ("next" === n.method) n.sent = n._sent = n.arg;else if ("throw" === n.method) { if (o === h) throw o = s, n.arg; n.dispatchException(n.arg); } else "return" === n.method && n.abrupt("return", n.arg); o = f; var p = tryCatch(e, r, n); if ("normal" === p.type) { if (o = n.done ? s : l, p.arg === y) continue; return { value: p.arg, done: n.done }; } "throw" === p.type && (o = s, n.method = "throw", n.arg = p.arg); } }; } function maybeInvokeDelegate(e, r) { var n = r.method, o = e.iterator[n]; if (o === t) return r.delegate = null, "throw" === n && e.iterator["return"] && (r.method = "return", r.arg = t, maybeInvokeDelegate(e, r), "throw" === r.method) || "return" !== n && (r.method = "throw", r.arg = new TypeError("The iterator does not provide a '" + n + "' method")), y; var i = tryCatch(o, e.iterator, r.arg); if ("throw" === i.type) return r.method = "throw", r.arg = i.arg, r.delegate = null, y; var a = i.arg; return a ? a.done ? (r[e.resultName] = a.value, r.next = e.nextLoc, "return" !== r.method && (r.method = "next", r.arg = t), r.delegate = null, y) : a : (r.method = "throw", r.arg = new TypeError("iterator result is not an object"), r.delegate = null, y); } function pushTryEntry(t) { var e = { tryLoc: t[0] }; 1 in t && (e.catchLoc = t[1]), 2 in t && (e.finallyLoc = t[2], e.afterLoc = t[3]), this.tryEntries.push(e); } function resetTryEntry(t) { var e = t.completion || {}; e.type = "normal", delete e.arg, t.completion = e; } function Context(t) { this.tryEntries = [{ tryLoc: "root" }], t.forEach(pushTryEntry, this), this.reset(!0); } function values(e) { if (e || "" === e) { var r = e[a]; if (r) return r.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) { var o = -1, i = function next() { for (; ++o < e.length;) if (n.call(e, o)) return next.value = e[o], next.done = !1, next; return next.value = t, next.done = !0, next; }; return i.next = i; } } throw new TypeError(_typeof(e) + " is not iterable"); } return GeneratorFunction.prototype = GeneratorFunctionPrototype, o(g, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), o(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, u, "GeneratorFunction"), e.isGeneratorFunction = function (t) { var e = "function" == typeof t && t.constructor; return !!e && (e === GeneratorFunction || "GeneratorFunction" === (e.displayName || e.name)); }, e.mark = function (t) { return Object.setPrototypeOf ? Object.setPrototypeOf(t, GeneratorFunctionPrototype) : (t.__proto__ = GeneratorFunctionPrototype, define(t, u, "GeneratorFunction")), t.prototype = Object.create(g), t; }, e.awrap = function (t) { return { __await: t }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, c, function () { return this; }), e.AsyncIterator = AsyncIterator, e.async = function (t, r, n, o, i) { void 0 === i && (i = Promise); var a = new AsyncIterator(wrap(t, r, n, o), i); return e.isGeneratorFunction(r) ? a : a.next().then(function (t) { return t.done ? t.value : a.next(); }); }, defineIteratorMethods(g), define(g, u, "Generator"), define(g, a, function () { return this; }), define(g, "toString", function () { return "[object Generator]"; }), e.keys = function (t) { var e = Object(t), r = []; for (var n in e) r.push(n); return r.reverse(), function next() { for (; r.length;) { var t = r.pop(); if (t in e) return next.value = t, next.done = !1, next; } return next.done = !0, next; }; }, e.values = values, Context.prototype = { constructor: Context, reset: function reset(e) { if (this.prev = 0, this.next = 0, this.sent = this._sent = t, this.done = !1, this.delegate = null, this.method = "next", this.arg = t, this.tryEntries.forEach(resetTryEntry), !e) for (var r in this) "t" === r.charAt(0) && n.call(this, r) && !isNaN(+r.slice(1)) && (this[r] = t); }, stop: function stop() { this.done = !0; var t = this.tryEntries[0].completion; if ("throw" === t.type) throw t.arg; return this.rval; }, dispatchException: function dispatchException(e) { if (this.done) throw e; var r = this; function handle(n, o) { return a.type = "throw", a.arg = e, r.next = n, o && (r.method = "next", r.arg = t), !!o; } for (var o = this.tryEntries.length - 1; o >= 0; --o) { var i = this.tryEntries[o], a = i.completion; if ("root" === i.tryLoc) return handle("end"); if (i.tryLoc <= this.prev) { var c = n.call(i, "catchLoc"), u = n.call(i, "finallyLoc"); if (c && u) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } else if (c) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); } else { if (!u) throw Error("try statement without catch or finally"); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } } } }, abrupt: function abrupt(t, e) { for (var r = this.tryEntries.length - 1; r >= 0; --r) { var o = this.tryEntries[r]; if (o.tryLoc <= this.prev && n.call(o, "finallyLoc") && this.prev < o.finallyLoc) { var i = o; break; } } i && ("break" === t || "continue" === t) && i.tryLoc <= e && e <= i.finallyLoc && (i = null); var a = i ? i.completion : {}; return a.type = t, a.arg = e, i ? (this.method = "next", this.next = i.finallyLoc, y) : this.complete(a); }, complete: function complete(t, e) { if ("throw" === t.type) throw t.arg; return "break" === t.type || "continue" === t.type ? this.next = t.arg : "return" === t.type ? (this.rval = this.arg = t.arg, this.method = "return", this.next = "end") : "normal" === t.type && e && (this.next = e), y; }, finish: function finish(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.finallyLoc === t) return this.complete(r.completion, r.afterLoc), resetTryEntry(r), y; } }, "catch": function _catch(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.tryLoc === t) { var n = r.completion; if ("throw" === n.type) { var o = n.arg; resetTryEntry(r); } return o; } } throw Error("illegal catch attempt"); }, delegateYield: function delegateYield(e, r, n) { return this.delegate = { iterator: values(e), resultName: r, nextLoc: n }, "next" === this.method && (this.arg = t), y; } }, e; }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t["return"] || t["return"](); } finally { if (u) throw o; } } }; }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }









var Carriers = function Carriers(_ref) {
  var slug = _ref.slug,
    id = _ref.id;
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    carriers = _useSelector.carriers,
    installedCarriers = _useSelector.installedCarriers;
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]),
    _useState2 = _slicedToArray(_useState, 2),
    selectedItems = _useState2[0],
    setSelectedItems = _useState2[1];
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector2 = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    shopOrigin = _useSelector2.shopOrigin,
    alertMessageType = _useSelector2.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    setSelectedItems(installedCarriers === null || installedCarriers === void 0 ? void 0 : installedCarriers.map(function (ic) {
      return ic.id;
    }));
  }, [installedCarriers, carriers]);
  var resourceName = {
    singular: "carrier",
    plural: "carriers"
  };
  var onSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)( /*#__PURE__*/_asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee() {
    var selectedCarriers;
    return _regeneratorRuntime().wrap(function _callee$(_context) {
      while (1) switch (_context.prev = _context.next) {
        case 0:
          selectedCarriers = [];
          selectedItems.forEach(function (item) {
            var _iterator = _createForOfIteratorHelper(carriers),
              _step;
            try {
              for (_iterator.s(); !(_step = _iterator.n()).done;) {
                var carr = _step.value;
                if (carr.id === item) {
                  selectedCarriers.push({
                    id: carr.id,
                    value: carr.value
                  });
                }
              }
            } catch (err) {
              _iterator.e(err);
            } finally {
              _iterator.f();
            }
          });
          _context.prev = 2;
          _context.next = 5;
          return dispatch((0,_Actions_Carrriers__WEBPACK_IMPORTED_MODULE_3__.saveEnabledProviders)(slug, id, selectedCarriers, shopOrigin));
        case 5:
          // Close the modal upon successful save
          dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_5__.toggleModalDisplay)(false, ""));
          _context.next = 11;
          break;
        case 8:
          _context.prev = 8;
          _context.t0 = _context["catch"](2);
          console.error("Error saving carriers:", _context.t0);
          // Optionally handle the error
        case 11:
        case "end":
          return _context.stop();
      }
    }, _callee, null, [[2, 8]]);
  })), [dispatch, slug, id, shopOrigin, selectedItems, carriers]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_utils_ModalComponent__WEBPACK_IMPORTED_MODULE_4__["default"], {
    title: "Carriers",
    primaryAction: {
      content: "Save",
      onAction: onSubmit,
      // Handle the form submission
      loading: alertMessageType === "loading",
      primary: true
    },
    secondaryActions: [{
      content: "Close",
      onAction: function onAction() {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_5__.toggleModalDisplay)(false, ""));
      }
    }],
    large: true,
    type: "QUOTE_MODAL",
    onClose: function onClose() {
      return dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_5__.toggleModalDisplay)(false, ""));
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Modal.Section, {
      children: [" ", carriers && installedCarriers ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.Fragment, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.ResourceList, {
          resourceName: resourceName,
          items: carriers,
          renderItem: renderItem,
          selectedItems: selectedItems,
          onSelectionChange: setSelectedItems,
          selectable: true
        })
      }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
        className: "spinner",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Spinner, {})
      })
      // (
      //     <PageSkeleton>
      //         <Loading />
      //     </PageSkeleton>
      // )
      ]
    })
  });
};
function renderItem(item) {
  var id = item.id,
    carrier_name = item.carrier_name,
    image_src = item.image_src,
    scac = item.scac;
  var setImageSize = function setImageSize() {
    var style = {
      objectFit: "cover"
    };
    var SCACS = ["oakh", "odfl", "saia"];
    if (SCACS.includes(scac === null || scac === void 0 ? void 0 : scac.toLowerCase())) {
      style.maxHeight = "70px";
      style.marginRight = "1.2em";
    } else style.maxWidth = "100px";
    return style;
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.ResourceItem, {
    id: id,
    accessibilityLabel: "View details for ".concat(carrier_name),
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.InlineStack, {
      align: "space-between",
      blockAlign: "center",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.InlineStack, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("h3", {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Text, {
            as: "span",
            fontWeight: "semibold",
            children: carrier_name
          })
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.InlineStack, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("img", {
          src: "/carrier_logos/".concat(image_src),
          alt: carrier_name,
          style: setImageSize()
        })
      })]
    })
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Carriers);

/***/ }),

/***/ "./resources/js/src/utils/ModalComponent.js":
/*!**************************************************!*\
  !*** ./resources/js/src/utils/ModalComponent.js ***!
  \**************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_app_bridge_react__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/app-bridge-react */ "./node_modules/@shopify/app-bridge-react/dist/index.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");




var ModalComponent = function ModalComponent(props) {
  var _props$primaryAction, _props$primaryAction2, _props$primaryAction3, _props$primaryAction4, _props$secondaryActio, _props$secondaryActio2, _props$secondaryActio3, _props$secondaryActio4, _props$secondaryActio5;
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_0__.useSelector)(function (state) {
      return state.app;
    }),
    modal = _useSelector.modal;
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_0__.useDispatch)();
  return (
    /*#__PURE__*/
    //     <Modal
    //         open={modal.open && modal.type === props.type}
    //         onClose={() => dispatch(toggleModalDisplay(false, ""))}
    //         {...props}
    //     >
    //         {props.children}
    //     </Modal>
    // );
    (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_shopify_app_bridge_react__WEBPACK_IMPORTED_MODULE_3__.Modal, {
      id: props === null || props === void 0 ? void 0 : props.type,
      open: (modal === null || modal === void 0 ? void 0 : modal.open) && modal.type === (props === null || props === void 0 ? void 0 : props.type),
      onHide: function onHide() {
        return dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_1__.toggleModalDisplay)(false, ""));
      },
      variant: props !== null && props !== void 0 && props.large ? "large" : "base",
      children: [props.children, /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("ui-title-bar", {
        title: props === null || props === void 0 ? void 0 : props.title,
        children: [(props === null || props === void 0 ? void 0 : props.primaryAction) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("button", {
          variant: "primary",
          onClick: props === null || props === void 0 ? void 0 : props.primaryAction.onAction,
          disabled: (props === null || props === void 0 || (_props$primaryAction = props.primaryAction) === null || _props$primaryAction === void 0 ? void 0 : _props$primaryAction.disabled) || (props === null || props === void 0 || (_props$primaryAction2 = props.primaryAction) === null || _props$primaryAction2 === void 0 ? void 0 : _props$primaryAction2.loading) || false
          //Pasing null will load the loader
          ,
          loading: props !== null && props !== void 0 && (_props$primaryAction3 = props.primaryAction) !== null && _props$primaryAction3 !== void 0 && _props$primaryAction3.loading ? "" : false,
          children: props === null || props === void 0 || (_props$primaryAction4 = props.primaryAction) === null || _props$primaryAction4 === void 0 ? void 0 : _props$primaryAction4.content
        }), (props === null || props === void 0 ? void 0 : props.secondaryActions) && (props === null || props === void 0 || (_props$secondaryActio = props.secondaryActions) === null || _props$secondaryActio === void 0 ? void 0 : _props$secondaryActio.length) > 0 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("button", {
          onClick: props === null || props === void 0 || (_props$secondaryActio2 = props.secondaryActions[0]) === null || _props$secondaryActio2 === void 0 ? void 0 : _props$secondaryActio2.onAction,
          disabled: (props === null || props === void 0 || (_props$secondaryActio3 = props.secondaryActions[0]) === null || _props$secondaryActio3 === void 0 ? void 0 : _props$secondaryActio3.loading) || false,
          loading: props !== null && props !== void 0 && (_props$secondaryActio4 = props.secondaryActions[0]) !== null && _props$secondaryActio4 !== void 0 && _props$secondaryActio4.loading ? "" : false,
          children: props === null || props === void 0 || (_props$secondaryActio5 = props.secondaryActions[0]) === null || _props$secondaryActio5 === void 0 ? void 0 : _props$secondaryActio5.content
        })]
      })]
    })
  );
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ModalComponent);

/***/ }),

/***/ "./node_modules/@shopify/polaris-icons/dist/icons/CheckboxIcon.svg.mjs":
/*!*****************************************************************************!*\
  !*** ./node_modules/@shopify/polaris-icons/dist/icons/CheckboxIcon.svg.mjs ***!
  \*****************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   S: () => (/* binding */ SvgCheckboxIcon)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");


var SvgCheckboxIcon = function SvgCheckboxIcon(props) {
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("svg", Object.assign({
    viewBox: "0 0 20 20"
  }, props), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("path", {
    d: "M13.28 8.78a.75.75 0 0 0-1.06-1.06l-2.97 2.97-1.22-1.22a.75.75 0 0 0-1.06 1.06l1.75 1.75a.75.75 0 0 0 1.06 0l3.5-3.5Z"
  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("path", {
    fillRule: "evenodd",
    d: "M6.25 3.5a2.75 2.75 0 0 0-2.75 2.75v7.5a2.75 2.75 0 0 0 2.75 2.75h7.5a2.75 2.75 0 0 0 2.75-2.75v-7.5a2.75 2.75 0 0 0-2.75-2.75h-7.5Zm-1.25 2.75c0-.69.56-1.25 1.25-1.25h7.5c.69 0 1.25.56 1.25 1.25v7.5c0 .69-.56 1.25-1.25 1.25h-7.5c-.69 0-1.25-.56-1.25-1.25v-7.5Z"
  }));
};
SvgCheckboxIcon.displayName = "CheckboxIcon";




/***/ }),

/***/ "./node_modules/@shopify/polaris-icons/dist/icons/MinusIcon.svg.mjs":
/*!**************************************************************************!*\
  !*** ./node_modules/@shopify/polaris-icons/dist/icons/MinusIcon.svg.mjs ***!
  \**************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   S: () => (/* binding */ SvgMinusIcon)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");


var SvgMinusIcon = function SvgMinusIcon(props) {
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("svg", Object.assign({
    viewBox: "0 0 20 20"
  }, props), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("path", {
    fillRule: "evenodd",
    d: "M5 10c0-.414.336-.75.75-.75h8.5c.414 0 .75.336.75.75s-.336.75-.75.75h-8.5c-.414 0-.75-.336-.75-.75Z"
  }));
};
SvgMinusIcon.displayName = "MinusIcon";




/***/ })

}]);