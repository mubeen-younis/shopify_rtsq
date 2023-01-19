"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["resources_js_src_components_Pages_Providers_js"],{

/***/ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.js":
/*!**************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.js ***!
  \**************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "BulkActions": () => (/* binding */ BulkActions)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var lodash_debounce__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! lodash/debounce */ "./node_modules/lodash/debounce.js");
/* harmony import */ var lodash_debounce__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(lodash_debounce__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _EventListener_EventListener_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../EventListener/EventListener.js */ "./node_modules/@shopify/polaris/dist/esm/components/EventListener/EventListener.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/i18n/hooks.js");
/* harmony import */ var _shopify_polaris_tokens__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris-tokens */ "./node_modules/@shopify/polaris-tokens/dist/index.esm.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _Popover_Popover_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../Popover/Popover.js */ "./node_modules/@shopify/polaris/dist/esm/components/Popover/Popover.js");
/* harmony import */ var _ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../ActionList/ActionList.js */ "./node_modules/@shopify/polaris/dist/esm/components/ActionList/ActionList.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../Button/Button.js */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../ButtonGroup/ButtonGroup.js */ "./node_modules/@shopify/polaris/dist/esm/components/ButtonGroup/ButtonGroup.js");
/* harmony import */ var react_transition_group__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! react-transition-group */ "./node_modules/react-transition-group/esm/Transition.js");
/* harmony import */ var react_transition_group__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! react-transition-group */ "./node_modules/react-transition-group/esm/CSSTransition.js");
/* harmony import */ var _utilities_clamp_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../utilities/clamp.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/clamp.js");
/* harmony import */ var _CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../CheckableButton/CheckableButton.js */ "./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.js");
/* harmony import */ var _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./BulkActions.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.scss.js");
/* harmony import */ var _components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./components/BulkActionButton/BulkActionButton.js */ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js");
















const MAX_PROMOTED_ACTIONS = 2;
const slideClasses = {
  appear: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Slide, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Slide-appear"]),
  appearActive: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Slide, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Slide-appearing"]),
  enter: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Slide, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Slide-enter"]),
  enterActive: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Slide, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Slide-entering"]),
  exit: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Slide, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Slide-exit"])
};

class BulkActionsInner extends react__WEBPACK_IMPORTED_MODULE_0__.PureComponent {
  constructor(...args) {
    super(...args);
    this.state = {
      smallScreenPopoverVisible: false,
      largeScreenPopoverVisible: false,
      containerWidth: 0,
      measuring: true
    };
    this.containerNode = null;
    this.largeScreenButtonsNode = null;
    this.moreActionsNode = null;
    this.checkableWrapperNode = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    this.largeScreenGroupNode = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    this.smallScreenGroupNode = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();
    this.promotedActionsWidths = [];
    this.bulkActionsWidth = 0;
    this.addedMoreActionsWidthForMeasuring = 0;
    this.handleResize = lodash_debounce__WEBPACK_IMPORTED_MODULE_1___default()(() => {
      const {
        smallScreenPopoverVisible,
        largeScreenPopoverVisible
      } = this.state;

      if (this.containerNode) {
        const containerWidth = this.containerNode.getBoundingClientRect().width;

        if (containerWidth > 0) {
          this.setState({
            containerWidth
          });
        }
      }

      if (smallScreenPopoverVisible || largeScreenPopoverVisible) {
        this.setState({
          smallScreenPopoverVisible: false,
          largeScreenPopoverVisible: false
        });
      }
    }, 50, {
      trailing: true
    });

    this.setLargeScreenButtonsNode = node => {
      this.largeScreenButtonsNode = node;
    };

    this.setContainerNode = node => {
      this.containerNode = node;
    };

    this.setMoreActionsNode = node => {
      this.moreActionsNode = node;
    };

    this.setSelectMode = val => {
      const {
        onSelectModeToggle
      } = this.props;

      if (onSelectModeToggle) {
        onSelectModeToggle(val);
      }
    };

    this.toggleSmallScreenPopover = () => {
      if (this.props.onMoreActionPopoverToggle) {
        this.props.onMoreActionPopoverToggle(this.state.smallScreenPopoverVisible);
      }

      this.setState(({
        smallScreenPopoverVisible
      }) => ({
        smallScreenPopoverVisible: !smallScreenPopoverVisible
      }));
    };

    this.toggleLargeScreenPopover = () => {
      if (this.props.onMoreActionPopoverToggle) {
        this.props.onMoreActionPopoverToggle(this.state.largeScreenPopoverVisible);
      }

      this.setState(({
        largeScreenPopoverVisible
      }) => ({
        largeScreenPopoverVisible: !largeScreenPopoverVisible
      }));
    };

    this.handleMeasurement = width => {
      const {
        measuring
      } = this.state;

      if (measuring) {
        this.promotedActionsWidths.push(width);
      }
    };
  }

  numberOfPromotedActionsToRender() {
    const {
      promotedActions
    } = this.props;
    const {
      containerWidth,
      measuring
    } = this.state;

    if (!promotedActions) {
      return 0;
    }

    if (containerWidth >= this.bulkActionsWidth || measuring) {
      return promotedActions.length;
    }

    let sufficientSpace = false;
    let counter = promotedActions.length - 1;
    let totalWidth = 0;

    while (!sufficientSpace && counter >= 0) {
      totalWidth += this.promotedActionsWidths[counter];
      const widthWithRemovedAction = this.bulkActionsWidth - totalWidth + this.addedMoreActionsWidthForMeasuring;

      if (containerWidth >= widthWithRemovedAction) {
        sufficientSpace = true;
      } else {
        counter--;
      }
    }

    return (0,_utilities_clamp_js__WEBPACK_IMPORTED_MODULE_5__.clamp)(counter, 0, promotedActions.length);
  }

  hasActions() {
    const {
      promotedActions,
      actions
    } = this.props;
    return Boolean(promotedActions && promotedActions.length > 0 || actions && actions.length > 0);
  }

  actionSections() {
    const {
      actions
    } = this.props;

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
  } // eslint-disable-next-line @typescript-eslint/member-ordering


  componentDidMount() {
    const {
      actions,
      promotedActions
    } = this.props;

    if (promotedActions && !actions && this.moreActionsNode) {
      this.addedMoreActionsWidthForMeasuring = this.moreActionsNode.getBoundingClientRect().width;
    }

    this.bulkActionsWidth = this.largeScreenButtonsNode ? this.largeScreenButtonsNode.getBoundingClientRect().width - this.addedMoreActionsWidthForMeasuring : 0;

    if (this.containerNode) {
      this.setState({
        containerWidth: this.containerNode.getBoundingClientRect().width,
        measuring: false
      });
    }
  } // eslint-disable-next-line @typescript-eslint/member-ordering


  render() {
    const {
      selectMode,
      accessibilityLabel,
      label = '',
      onToggleAll,
      selected,
      smallScreen,
      disabled,
      promotedActions,
      paginatedSelectAllText = null,
      paginatedSelectAllAction,
      i18n
    } = this.props;
    const actionSections = this.actionSections();

    if (promotedActions && promotedActions.length > MAX_PROMOTED_ACTIONS) {
      // eslint-disable-next-line no-console
      console.warn(i18n.translate('Polaris.ResourceList.BulkActions.warningMessage', {
        maxPromotedActions: MAX_PROMOTED_ACTIONS
      }));
    }

    const {
      smallScreenPopoverVisible,
      largeScreenPopoverVisible,
      measuring
    } = this.state;
    const paginatedSelectAllActionMarkup = paginatedSelectAllAction ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_6__.Button, {
      onClick: paginatedSelectAllAction.onAction,
      plain: true,
      disabled: disabled
    }, paginatedSelectAllAction.content) : null;
    const paginatedSelectAllTextMarkup = paginatedSelectAllText && paginatedSelectAllAction ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
      "aria-live": "polite"
    }, paginatedSelectAllText) : paginatedSelectAllText;
    const paginatedSelectAllMarkup = paginatedSelectAllActionMarkup || paginatedSelectAllTextMarkup ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].PaginatedSelectAll
    }, paginatedSelectAllTextMarkup, " ", paginatedSelectAllActionMarkup) : null;
    const cancelButton = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_6__.Button, {
      onClick: this.setSelectMode.bind(this, false),
      disabled: disabled
    }, i18n.translate('Polaris.Common.cancel'));
    const numberOfPromotedActionsToRender = this.numberOfPromotedActionsToRender();
    const allActionsPopover = this.hasActions() ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Popover,
      ref: this.setMoreActionsNode
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Popover_Popover_js__WEBPACK_IMPORTED_MODULE_7__.Popover, {
      active: smallScreenPopoverVisible,
      activator: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_8__.BulkActionButton, {
        disclosure: true,
        onAction: this.toggleSmallScreenPopover,
        content: i18n.translate('Polaris.ResourceList.BulkActions.actionsActivatorLabel'),
        disabled: disabled,
        indicator: this.isNewBadgeInBadgeActions()
      }),
      onClose: this.toggleSmallScreenPopover
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_9__.ActionList, {
      items: promotedActions,
      sections: actionSections,
      onActionAnyItem: this.toggleSmallScreenPopover
    }))) : null;
    const promotedActionsMarkup = promotedActions && numberOfPromotedActionsToRender > 0 ? [...promotedActions].slice(0, numberOfPromotedActionsToRender).map((action, index) => /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_8__.BulkActionButton, Object.assign({
      disabled: disabled
    }, action, {
      key: index,
      handleMeasurement: this.handleMeasurement
    }))) : null;
    const rolledInPromotedActions = promotedActions && numberOfPromotedActionsToRender < promotedActions.length ? [...promotedActions].slice(numberOfPromotedActionsToRender) : [];
    const activatorLabel = !promotedActions || promotedActions && numberOfPromotedActionsToRender === 0 && !measuring ? i18n.translate('Polaris.ResourceList.BulkActions.actionsActivatorLabel') : i18n.translate('Polaris.ResourceList.BulkActions.moreActionsActivatorLabel');
    let combinedActions = [];

    if (actionSections && rolledInPromotedActions.length > 0) {
      combinedActions = [{
        items: rolledInPromotedActions
      }, ...actionSections];
    } else if (actionSections) {
      combinedActions = actionSections;
    } else if (rolledInPromotedActions.length > 0) {
      combinedActions = [{
        items: rolledInPromotedActions
      }];
    }

    const actionsPopover = actionSections || rolledInPromotedActions.length > 0 || measuring ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Popover,
      ref: this.setMoreActionsNode
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Popover_Popover_js__WEBPACK_IMPORTED_MODULE_7__.Popover, {
      active: largeScreenPopoverVisible,
      activator: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_components_BulkActionButton_BulkActionButton_js__WEBPACK_IMPORTED_MODULE_8__.BulkActionButton, {
        disclosure: true,
        onAction: this.toggleLargeScreenPopover,
        content: activatorLabel,
        disabled: disabled,
        indicator: this.isNewBadgeInBadgeActions()
      }),
      onClose: this.toggleLargeScreenPopover
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_9__.ActionList, {
      sections: combinedActions,
      onActionAnyItem: this.toggleLargeScreenPopover
    }))) : null;
    const checkableButtonProps = {
      accessibilityLabel,
      label,
      selected,
      selectMode,
      onToggleAll,
      measuring,
      disabled
    };
    const smallScreenGroup = smallScreen ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react_transition_group__WEBPACK_IMPORTED_MODULE_10__["default"], {
      timeout: 0,
      in: selectMode,
      key: "smallGroup",
      nodeRef: this.smallScreenGroupNode
    }, status => {
      const smallScreenGroupClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Group, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Group-smallScreen"], _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"][`Group-${status}`]);
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: smallScreenGroupClassName,
        ref: this.smallScreenGroupNode
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].ButtonGroupWrapper
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_11__.ButtonGroup, {
        segmented: true
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react_transition_group__WEBPACK_IMPORTED_MODULE_12__["default"], {
        nodeRef: this.checkableWrapperNode,
        in: selectMode,
        timeout: _shopify_polaris_tokens__WEBPACK_IMPORTED_MODULE_2__.durationBase,
        classNames: slideClasses,
        appear: !selectMode
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].CheckableContainer,
        ref: this.checkableWrapperNode
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_13__.CheckableButton, Object.assign({}, checkableButtonProps, {
        smallScreen: true
      })))), allActionsPopover, cancelButton)), paginatedSelectAllMarkup);
    }) : null;
    const largeGroupContent = promotedActionsMarkup || actionsPopover ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_11__.ButtonGroup, {
      segmented: true
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_13__.CheckableButton, checkableButtonProps), promotedActionsMarkup, actionsPopover) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_13__.CheckableButton, checkableButtonProps);
    const largeScreenGroup = smallScreen ? null : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react_transition_group__WEBPACK_IMPORTED_MODULE_10__["default"], {
      timeout: 0,
      in: selectMode,
      key: "largeGroup",
      nodeRef: this.largeScreenGroupNode
    }, status => {
      const largeScreenGroupClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_3__.classNames)(_BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Group, _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Group-largeScreen"], !measuring && _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"][`Group-${status}`], measuring && _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"]["Group-measuring"]);
      return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: largeScreenGroupClassName,
        ref: this.largeScreenGroupNode
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_EventListener_EventListener_js__WEBPACK_IMPORTED_MODULE_14__.EventListener, {
        event: "resize",
        handler: this.handleResize
      }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].ButtonGroupWrapper,
        ref: this.setLargeScreenButtonsNode
      }, largeGroupContent), paginatedSelectAllMarkup);
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      ref: this.setContainerNode
    }, smallScreenGroup, largeScreenGroup);
  }

  isNewBadgeInBadgeActions() {
    const actions = this.actionSections();
    if (!actions) return false;

    for (const action of actions) {
      for (const item of action.items) {
        var _item$badge;

        if (((_item$badge = item.badge) == null ? void 0 : _item$badge.status) === 'new') return true;
      }
    }

    return false;
  }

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

function BulkActions(props) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_15__.useI18n)();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(BulkActionsInner, Object.assign({}, props, {
    i18n: i18n
  }));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.scss.js":
/*!*******************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.scss.js ***!
  \*******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "Group": "Polaris-BulkActions__Group",
  "Group-measuring": "Polaris-BulkActions__Group--measuring",
  "Group-entering": "Polaris-BulkActions__Group--entering",
  "Group-exiting": "Polaris-BulkActions__Group--exiting",
  "Group-entered": "Polaris-BulkActions__Group--entered",
  "Group-exited": "Polaris-BulkActions__Group--exited",
  "Group-smallScreen": "Polaris-BulkActions__Group--smallScreen",
  "Group-largeScreen": "Polaris-BulkActions__Group--largeScreen",
  "ButtonGroupWrapper": "Polaris-BulkActions__ButtonGroupWrapper",
  "BulkActionButton": "Polaris-BulkActions__BulkActionButton",
  "CheckableContainer": "Polaris-BulkActions__CheckableContainer",
  "disabled": "Polaris-BulkActions--disabled",
  "PaginatedSelectAll": "Polaris-BulkActions__PaginatedSelectAll",
  "Slide": "Polaris-BulkActions__Slide",
  "Slide-appear": "Polaris-BulkActions__Slide--appear",
  "Slide-enter": "Polaris-BulkActions__Slide--enter",
  "Slide-exit": "Polaris-BulkActions__Slide--exit",
  "Slide-appearing": "Polaris-BulkActions__Slide--appearing",
  "Slide-entering": "Polaris-BulkActions__Slide--entering"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js":
/*!***********************************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/BulkActions/components/BulkActionButton/BulkActionButton.js ***!
  \***********************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "BulkActionButton": () => (/* binding */ BulkActionButton)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../../Button/Button.js */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _Indicator_Indicator_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../Indicator/Indicator.js */ "./node_modules/@shopify/polaris/dist/esm/components/Indicator/Indicator.js");
/* harmony import */ var _utilities_use_component_did_mount_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../../utilities/use-component-did-mount.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/use-component-did-mount.js");
/* harmony import */ var _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../BulkActions.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.scss.js");






var _ref = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Indicator_Indicator_js__WEBPACK_IMPORTED_MODULE_1__.Indicator, null);

function BulkActionButton({
  handleMeasurement,
  url,
  external,
  onAction,
  content,
  disclosure,
  accessibilityLabel,
  disabled,
  indicator
}) {
  const bulkActionButton = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  (0,_utilities_use_component_did_mount_js__WEBPACK_IMPORTED_MODULE_2__.useComponentDidMount)(() => {
    if (handleMeasurement && bulkActionButton.current) {
      const width = bulkActionButton.current.getBoundingClientRect().width;
      handleMeasurement(width);
    }
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _BulkActions_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].BulkActionButton,
    ref: bulkActionButton
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_4__.Button, {
    external: external,
    url: url,
    "aria-label": accessibilityLabel,
    onClick: onAction,
    disabled: disabled,
    disclosure: disclosure
  }, content), indicator && _ref);
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.js":
/*!**********************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.js ***!
  \**********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "CheckableButton": () => (/* binding */ CheckableButton)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../Checkbox/Checkbox.js */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/resource-list/context.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/context.js");
/* harmony import */ var _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./CheckableButton.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.scss.js");






function CheckableButton({
  accessibilityLabel,
  label = '',
  onToggleAll,
  selected,
  selectMode,
  plain,
  measuring,
  disabled,
  smallScreen
}) {
  const checkBoxRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  const {
    registerCheckableButtons
  } = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_1__.ResourceListContext);
  let currentKey = 'bulkLg';

  if (plain) {
    currentKey = 'plain';
  } else if (smallScreen) {
    currentKey = 'bulkSm';
  }

  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (checkBoxRef.current && registerCheckableButtons) {
      registerCheckableButtons(currentKey, checkBoxRef.current);
    }
  }, [currentKey, registerCheckableButtons]);
  const className = plain ? (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_2__.classNames)(_CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].CheckableButton, _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"]["CheckableButton-plain"]) : (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_2__.classNames)(_CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].CheckableButton, selectMode && _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"]["CheckableButton-selectMode"], selected && _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"]["CheckableButton-selected"], measuring && _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"]["CheckableButton-measuring"]);
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: className,
    onClick: onToggleAll
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].Checkbox
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_4__.Checkbox, {
    label: accessibilityLabel,
    labelHidden: true,
    checked: selected,
    disabled: disabled,
    onChange: onToggleAll,
    ref: checkBoxRef
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
    className: _CheckableButton_scss_js__WEBPACK_IMPORTED_MODULE_3__["default"].Label
  }, label));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.scss.js":
/*!***************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.scss.js ***!
  \***************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "CheckableButton": "Polaris-CheckableButton",
  "CheckableButton-measuring": "Polaris-CheckableButton__CheckableButton--measuring",
  "CheckableButton-plain": "Polaris-CheckableButton__CheckableButton--plain",
  "CheckableButton-selectMode": "Polaris-CheckableButton__CheckableButton--selectMode",
  "CheckableButton-selected": "Polaris-CheckableButton__CheckableButton--selected",
  "Checkbox": "Polaris-CheckableButton__Checkbox",
  "Label": "Polaris-CheckableButton__Label"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/EmptySearchResult.js":
/*!**************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/EmptySearchResult.js ***!
  \**************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "EmptySearchResult": () => (/* binding */ EmptySearchResult)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/i18n/hooks.js");
/* harmony import */ var _Image_Image_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../Image/Image.js */ "./node_modules/@shopify/polaris/dist/esm/components/Image/Image.js");
/* harmony import */ var _TextStyle_TextStyle_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../TextStyle/TextStyle.js */ "./node_modules/@shopify/polaris/dist/esm/components/TextStyle/TextStyle.js");
/* harmony import */ var _Stack_Stack_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../Stack/Stack.js */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _DisplayText_DisplayText_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../DisplayText/DisplayText.js */ "./node_modules/@shopify/polaris/dist/esm/components/DisplayText/DisplayText.js");
/* harmony import */ var _illustrations_empty_search_svg_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./illustrations/empty-search.svg.js */ "./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/illustrations/empty-search.svg.js");








function EmptySearchResult({
  title,
  description,
  withIllustration
}) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_1__.useI18n)();
  const altText = i18n.translate('Polaris.EmptySearchResult.altText');
  const descriptionMarkup = description ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("p", null, description) : null;
  const illustrationMarkup = withIllustration ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Image_Image_js__WEBPACK_IMPORTED_MODULE_2__.Image, {
    alt: altText,
    source: _illustrations_empty_search_svg_js__WEBPACK_IMPORTED_MODULE_3__["default"],
    draggable: false
  }) : null;
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Stack_Stack_js__WEBPACK_IMPORTED_MODULE_4__.Stack, {
    alignment: "center",
    vertical: true
  }, illustrationMarkup, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_DisplayText_DisplayText_js__WEBPACK_IMPORTED_MODULE_5__.DisplayText, {
    size: "small"
  }, title), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_TextStyle_TextStyle_js__WEBPACK_IMPORTED_MODULE_6__.TextStyle, {
    variation: "subdued"
  }, descriptionMarkup));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/illustrations/empty-search.svg.js":
/*!***************************************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/illustrations/empty-search.svg.js ***!
  \***************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
const img = "data:image/svg+xml,%3csvg width='60' height='60' fill='none' xmlns='http://www.w3.org/2000/svg'%3e%3cpath fill-rule='evenodd' clip-rule='evenodd' d='M41.87 24a17.87 17.87 0 11-35.74 0 17.87 17.87 0 0135.74 0zm-3.15 18.96a24 24 0 114.24-4.24L59.04 54.8a3 3 0 11-4.24 4.24L38.72 42.96z' fill='%238C9196'/%3e%3c/svg%3e";

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (img);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.js":
/*!****************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "ResourceItem": () => (/* binding */ ResourceItem)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../_virtual/_rollupPluginBabelHelpers.js */ "./node_modules/@shopify/polaris/dist/esm/_virtual/_rollupPluginBabelHelpers.js");
/* harmony import */ var _utilities_unique_id_unique_id_factory_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/unique-id/unique-id-factory.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/unique-id/unique-id-factory.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/i18n/hooks.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/HorizontalDotsMinor.svg.mjs");
/* harmony import */ var _Popover_Popover_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../Popover/Popover.js */ "./node_modules/@shopify/polaris/dist/esm/components/Popover/Popover.js");
/* harmony import */ var _UnstyledLink_UnstyledLink_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../UnstyledLink/UnstyledLink.js */ "./node_modules/@shopify/polaris/dist/esm/components/UnstyledLink/UnstyledLink.js");
/* harmony import */ var _ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../ActionList/ActionList.js */ "./node_modules/@shopify/polaris/dist/esm/components/ActionList/ActionList.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../Button/Button.js */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _Button_utils_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../Button/utils.js */ "./node_modules/@shopify/polaris/dist/esm/components/Button/utils.js");
/* harmony import */ var _ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../ButtonGroup/ButtonGroup.js */ "./node_modules/@shopify/polaris/dist/esm/components/ButtonGroup/ButtonGroup.js");
/* harmony import */ var lodash_isEqual__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! lodash/isEqual */ "./node_modules/lodash/isEqual.js");
/* harmony import */ var lodash_isEqual__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(lodash_isEqual__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../Checkbox/Checkbox.js */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ../../utilities/resource-list/context.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/context.js");
/* harmony import */ var _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../../utilities/resource-list/types.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/types.js");
/* harmony import */ var _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./ResourceItem.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.scss.js");


















const getUniqueCheckboxID = (0,_utilities_unique_id_unique_id_factory_js__WEBPACK_IMPORTED_MODULE_2__.globalIdGeneratorFactory)('ResourceListItemCheckbox');
const getUniqueOverlayID = (0,_utilities_unique_id_unique_id_factory_js__WEBPACK_IMPORTED_MODULE_2__.globalIdGeneratorFactory)('ResourceListItemOverlay');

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
    this.checkboxId = getUniqueCheckboxID();
    this.overlayId = getUniqueOverlayID();
    this.buttonOverlay = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createRef)();

    this.setNode = node => {
      this.node = node;
    };

    this.handleFocus = event => {
      if (event.target === this.buttonOverlay.current || this.node && event.target === this.node.querySelector(`#${this.overlayId}`)) {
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

    this.handleKeyUp = event => {
      const {
        onClick = noop,
        context: {
          selectMode
        }
      } = this.props;
      const {
        key
      } = event;

      if (key === 'Enter' && this.props.url && !selectMode) {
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
    const restNextContext = (0,_virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_3__.objectWithoutProperties)(nextProps.context, ["selectedItems"]),
          restNextProps = (0,_virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_3__.objectWithoutProperties)(nextProps, ["children", "context"]);

    const _this$props = this.props,
          restContext = (0,_virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_3__.objectWithoutProperties)(_this$props.context, ["selectedItems"]),
          restProps = (0,_virtual_rollupPluginBabelHelpers_js__WEBPACK_IMPORTED_MODULE_3__.objectWithoutProperties)(_this$props, ["children", "context"]);

    const nextSelectMode = nextProps.context.selectMode;
    return !lodash_isEqual__WEBPACK_IMPORTED_MODULE_1___default()(this.state, nextState) || this.props.context.selectMode !== nextSelectMode || !nextProps.context.selectMode && (!lodash_isEqual__WEBPACK_IMPORTED_MODULE_1___default()(restProps, restNextProps) || !lodash_isEqual__WEBPACK_IMPORTED_MODULE_1___default()(restContext, restNextContext));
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
        loading,
        resourceName
      },
      i18n,
      verticalAlignment,
      dataHref
    } = this.props;
    const {
      actionsMenuVisible,
      focused,
      focusedInner,
      selected
    } = this.state;
    let ownedMarkup = null;
    let handleMarkup = null;
    const mediaMarkup = media ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Media
    }, media) : null;

    if (selectable) {
      const checkboxAccessibilityLabel = name || accessibilityLabel || i18n.translate('Polaris.Common.checkbox');
      handleMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Handle,
        onClick: this.handleLargerSelectionArea
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        onClick: stopPropagation,
        className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].CheckboxWrapper
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        onChange: this.handleLargerSelectionArea
      }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Checkbox_Checkbox_js__WEBPACK_IMPORTED_MODULE_5__.Checkbox, {
        id: this.checkboxId,
        label: checkboxAccessibilityLabel,
        labelHidden: true,
        checked: selected,
        disabled: loading
      }))));
    }

    if (media || selectable) {
      ownedMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
        className: (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_6__.classNames)(_ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Owned, !mediaMarkup && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].OwnedNoMedia)
      }, handleMarkup, mediaMarkup);
    }

    const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_6__.classNames)(_ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].ResourceItem, focused && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].focused, selectable && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].selectable, selected && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].selected, selectMode && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].selectMode, persistActions && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].persistActions, focusedInner && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].focusedInner);
    const listItemClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_6__.classNames)(_ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].ListItem, focused && !focusedInner && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].focused);
    let actionsMarkup = null;
    let disclosureMarkup = null;

    if (shortcutActions && !loading) {
      if (persistActions) {
        actionsMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
          className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Actions,
          onClick: stopPropagation
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_7__.ButtonGroup, null, (0,_Button_utils_js__WEBPACK_IMPORTED_MODULE_8__.buttonsFrom)(shortcutActions, {
          plain: true
        })));
        const disclosureAccessibilityLabel = name ? i18n.translate('Polaris.ResourceList.Item.actionsDropdownLabel', {
          accessibilityLabel: name
        }) : i18n.translate('Polaris.ResourceList.Item.actionsDropdown');
        disclosureMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
          className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Disclosure,
          onClick: stopPropagation
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Popover_Popover_js__WEBPACK_IMPORTED_MODULE_9__.Popover, {
          activator: /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_10__.Button, {
            accessibilityLabel: disclosureAccessibilityLabel,
            onClick: this.handleActionsClick,
            plain: true,
            icon: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_11__.S
          }),
          onClose: this.handleCloseRequest,
          active: actionsMenuVisible
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ActionList_ActionList_js__WEBPACK_IMPORTED_MODULE_12__.ActionList, {
          items: shortcutActions
        })));
      } else {
        actionsMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
          className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Actions,
          onClick: stopPropagation
        }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_ButtonGroup_ButtonGroup_js__WEBPACK_IMPORTED_MODULE_7__.ButtonGroup, {
          segmented: true
        }, (0,_Button_utils_js__WEBPACK_IMPORTED_MODULE_8__.buttonsFrom)(shortcutActions, {
          size: 'slim'
        })));
      }
    }

    const content = children ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Content
    }, children) : null;
    const containerClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_6__.classNames)(_ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Container, verticalAlignment && _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"][(0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_6__.variationName)('alignment', verticalAlignment)]);
    const containerMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: containerClassName,
      id: this.props.id
    }, ownedMarkup, content, actionsMarkup, disclosureMarkup);
    const tabIndex = loading ? -1 : 0;
    const ariaLabel = accessibilityLabel || i18n.translate('Polaris.ResourceList.Item.viewItem', {
      itemName: name || resourceName && resourceName.singular || ''
    });
    const accessibleMarkup = url ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_UnstyledLink_UnstyledLink_js__WEBPACK_IMPORTED_MODULE_13__.UnstyledLink, {
      "aria-describedby": this.props.id,
      "aria-label": ariaLabel,
      className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Link,
      url: url,
      external: external,
      tabIndex: tabIndex,
      id: this.overlayId
    }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("button", {
      className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].Button,
      "aria-label": ariaLabel,
      "aria-controls": ariaControls,
      "aria-expanded": ariaExpanded,
      onClick: this.handleClick,
      tabIndex: tabIndex,
      ref: this.buttonOverlay
    });
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", {
      className: listItemClassName,
      "data-href": dataHref
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _ResourceItem_scss_js__WEBPACK_IMPORTED_MODULE_4__["default"].ItemWrapper
    }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      ref: this.setNode,
      className: className,
      onClick: this.handleClick,
      onFocus: this.handleFocus,
      onBlur: this.handleBlur,
      onKeyUp: this.handleKeyUp,
      onMouseOut: this.handleMouseOut,
      "data-href": url
    }, accessibleMarkup, containerMarkup)));
  }

}

function noop() {}

function stopPropagation(event) {
  event.stopPropagation();
}

function isSelected(id, selectedItems) {
  return Boolean(selectedItems && (Array.isArray(selectedItems) && selectedItems.includes(id) || selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_14__.SELECT_ALL_ITEMS));
}

function ResourceItem(props) {
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(BaseResourceItem, Object.assign({}, props, {
    context: (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_15__.ResourceListContext),
    i18n: (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_16__.useI18n)()
  }));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.scss.js":
/*!*********************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.scss.js ***!
  \*********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "CheckboxWrapper": "Polaris-ResourceItem__CheckboxWrapper",
  "ResourceItem": "Polaris-ResourceItem",
  "persistActions": "Polaris-ResourceItem--persistActions",
  "Actions": "Polaris-ResourceItem__Actions",
  "ItemWrapper": "Polaris-ResourceItem__ItemWrapper",
  "focusedInner": "Polaris-ResourceItem--focusedInner",
  "focused": "Polaris-ResourceItem--focused",
  "selected": "Polaris-ResourceItem--selected",
  "Link": "Polaris-ResourceItem__Link",
  "Button": "Polaris-ResourceItem__Button",
  "Container": "Polaris-ResourceItem__Container",
  "alignmentLeading": "Polaris-ResourceItem--alignmentLeading",
  "alignmentTrailing": "Polaris-ResourceItem--alignmentTrailing",
  "alignmentCenter": "Polaris-ResourceItem--alignmentCenter",
  "alignmentFill": "Polaris-ResourceItem--alignmentFill",
  "alignmentBaseline": "Polaris-ResourceItem--alignmentBaseline",
  "Owned": "Polaris-ResourceItem__Owned",
  "OwnedNoMedia": "Polaris-ResourceItem__OwnedNoMedia",
  "Handle": "Polaris-ResourceItem__Handle",
  "selectMode": "Polaris-ResourceItem--selectMode",
  "selectable": "Polaris-ResourceItem--selectable",
  "Media": "Polaris-ResourceItem__Media",
  "Content": "Polaris-ResourceItem__Content",
  "Disclosure": "Polaris-ResourceItem__Disclosure",
  "ListItem": "Polaris-ResourceItem__ListItem"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.js":
/*!****************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "ResourceList": () => (/* binding */ ResourceList)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var lodash_debounce__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! lodash/debounce */ "./node_modules/lodash/debounce.js");
/* harmony import */ var lodash_debounce__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(lodash_debounce__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _EventListener_EventListener_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../EventListener/EventListener.js */ "./node_modules/@shopify/polaris/dist/esm/components/EventListener/EventListener.js");
/* harmony import */ var _utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/i18n/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/i18n/hooks.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris-icons */ "./node_modules/@shopify/polaris-icons/dist/icons/EnableSelectionMinor.svg.mjs");
/* harmony import */ var _Spinner_Spinner_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! ../Spinner/Spinner.js */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _utilities_components_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../utilities/components.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/components.js");
/* harmony import */ var _Button_Button_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../Button/Button.js */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! ../../utilities/resource-list/context.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/context.js");
/* harmony import */ var _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../utilities/resource-list/types.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/types.js");
/* harmony import */ var _CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../CheckableButton/CheckableButton.js */ "./node_modules/@shopify/polaris/dist/esm/components/CheckableButton/CheckableButton.js");
/* harmony import */ var _BulkActions_BulkActions_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../BulkActions/BulkActions.js */ "./node_modules/@shopify/polaris/dist/esm/components/BulkActions/BulkActions.js");
/* harmony import */ var _EmptySearchResult_EmptySearchResult_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! ../EmptySearchResult/EmptySearchResult.js */ "./node_modules/@shopify/polaris/dist/esm/components/EmptySearchResult/EmptySearchResult.js");
/* harmony import */ var _Sticky_Sticky_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../Sticky/Sticky.js */ "./node_modules/@shopify/polaris/dist/esm/components/Sticky/Sticky.js");
/* harmony import */ var _ResourceItem_ResourceItem_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../ResourceItem/ResourceItem.js */ "./node_modules/@shopify/polaris/dist/esm/components/ResourceItem/ResourceItem.js");
/* harmony import */ var _Select_Select_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../Select/Select.js */ "./node_modules/@shopify/polaris/dist/esm/components/Select/Select.js");
/* harmony import */ var _utilities_use_lazy_ref_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../utilities/use-lazy-ref.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/use-lazy-ref.js");
/* harmony import */ var _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./ResourceList.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.scss.js");




















const SMALL_SCREEN_WIDTH = 458;
const SMALL_SPINNER_HEIGHT = 28;
const LARGE_SPINNER_HEIGHT = 45;

function getAllItemsOnPage(items, idForItem) {
  return items.map((item, index) => {
    return idForItem(item, index);
  });
}

const isSmallScreen = () => {
  return typeof window === 'undefined' ? false : window.innerWidth < SMALL_SCREEN_WIDTH;
};

function defaultIdForItem(item, index) {
  return Object.prototype.hasOwnProperty.call(item, 'id') ? item.id : index.toString();
}

const ResourceList = function ResourceList({
  items,
  filterControl,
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
  showHeader,
  totalItemsCount,
  sortValue,
  sortOptions,
  alternateTool,
  onSortChange,
  onSelectionChange,
  renderItem,
  idForItem = defaultIdForItem,
  resolveItemId
}) {
  const i18n = (0,_utilities_i18n_hooks_js__WEBPACK_IMPORTED_MODULE_2__.useI18n)();
  const [selectMode, setSelectMode] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(Boolean(selectedItems && selectedItems.length > 0));
  const [loadingPosition, setLoadingPositionState] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0);
  const [lastSelected, setLastSelected] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)();
  const [smallScreen, setSmallScreen] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(isSmallScreen());
  const forceUpdate = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)((x = 0) => x + 1, 0)[1];
  const [checkableButtons, setCheckableButtons] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(new Map());
  const defaultResourceName = (0,_utilities_use_lazy_ref_js__WEBPACK_IMPORTED_MODULE_3__.useLazyRef)(() => ({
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

  const handleResize = lodash_debounce__WEBPACK_IMPORTED_MODULE_1___default()(() => {
    const newSmallScreen = isSmallScreen();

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
  const isSelectable = Boolean(promotedBulkActions && promotedBulkActions.length > 0 || bulkActions && bulkActions.length > 0 || selectable);

  const bulkSelectState = () => {
    let selectState = 'indeterminate';

    if (!selectedItems || Array.isArray(selectedItems) && selectedItems.length === 0) {
      selectState = false;
    } else if (selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS || Array.isArray(selectedItems) && selectedItems.length === items.length) {
      selectState = true;
    }

    return selectState;
  };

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
    } else {
      return i18n.translate('Polaris.ResourceList.showing', {
        itemsCount,
        resource
      });
    }
  };

  const bulkActionsLabel = () => {
    const selectedItemsCount = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS ? `${items.length}+` : selectedItems.length;
    return i18n.translate('Polaris.ResourceList.selected', {
      selectedItemsCount
    });
  };

  const bulkActionsAccessibilityLabel = () => {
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
  };

  const paginatedSelectAllText = () => {
    if (!isSelectable || !hasMoreItems) {
      return;
    }

    if (selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS) {
      return i18n.translate(isFiltered ? 'Polaris.ResourceList.allFilteredItemsSelected' : 'Polaris.ResourceList.allItemsSelected', {
        itemsLength: items.length,
        resourceNamePlural: resourceName.plural
      });
    }
  };

  const paginatedSelectAllAction = () => {
    if (!isSelectable || !hasMoreItems) {
      return;
    }

    const actionText = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS ? i18n.translate('Polaris.Common.undo') : i18n.translate(isFiltered ? 'Polaris.ResourceList.selectAllFilteredItems' : 'Polaris.ResourceList.selectAllItems', {
      itemsLength: items.length,
      resourceNamePlural: resourceName.plural
    });
    return {
      content: actionText,
      onAction: handleSelectAllItemsInStore
    };
  };

  const emptySearchResultText = {
    title: i18n.translate('Polaris.ResourceList.emptySearchResultTitle', {
      resourceNamePlural: resourceName.plural
    }),
    description: i18n.translate('Polaris.ResourceList.emptySearchResultDescription')
  };

  const handleSelectAllItemsInStore = () => {
    const newlySelectedItems = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS ? getAllItemsOnPage(items, idForItem) : _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS;

    if (onSelectionChange) {
      onSelectionChange(newlySelectedItems);
    }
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

    if ((!selectedItems || selectedItems.length === 0) && !isSmallScreen()) {
      setSelectMode(false);
    }
  }, [selectedItems, selectMode]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    forceUpdate();
  }, [forceUpdate, items]);

  const renderItemWithId = (item, index) => {
    const id = idForItem(item, index);
    const itemContent = renderItem(item, id, index);

    if ( true && !(0,_utilities_components_js__WEBPACK_IMPORTED_MODULE_5__.isElementOfType)(itemContent, _ResourceItem_ResourceItem_js__WEBPACK_IMPORTED_MODULE_6__.ResourceItem)) {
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

  const handleCheckableButtonRegistration = (key, button) => {
    if (!checkableButtons.get(key)) {
      setCheckableButtons(new Map(checkableButtons).set(key, button));
    }
  };

  const handleSelectionChange = (selected, id, sortOrder, shiftKey) => {
    if (selectedItems == null || onSelectionChange == null) {
      return;
    }

    let newlySelectedItems = selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS ? getAllItemsOnPage(items, idForItem) : [...selectedItems];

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

    if (newlySelectedItems.length === 0 && !isSmallScreen()) {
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

    if (Array.isArray(selectedItems) && selectedItems.length === items.length || selectedItems === _utilities_resource_list_types_js__WEBPACK_IMPORTED_MODULE_4__.SELECT_ALL_ITEMS) {
      newlySelectedItems = [];
    } else {
      newlySelectedItems = items.map((item, index) => {
        return idForItem(item, index);
      });
    }

    if (newlySelectedItems.length === 0 && !isSmallScreen()) {
      handleSelectMode(false);
    } else if (newlySelectedItems.length > 0) {
      handleSelectMode(true);
    }

    let checkbox;

    if (isSmallScreen()) {
      checkbox = checkableButtons.get('bulkSm');
    } else if (newlySelectedItems.length === 0) {
      checkbox = checkableButtons.get('plain');
    } else {
      checkbox = checkableButtons.get('bulkLg');
    }

    if (onSelectionChange) {
      onSelectionChange(newlySelectedItems);
    } // setTimeout ensures execution after the Transition on BulkActions


    setTimeout(() => {
      checkbox && checkbox.focus();
    }, 0);
  };

  const bulkActionsMarkup = isSelectable ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].BulkActionsWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_BulkActions_BulkActions_js__WEBPACK_IMPORTED_MODULE_8__.BulkActions, {
    label: bulkActionsLabel(),
    accessibilityLabel: bulkActionsAccessibilityLabel(),
    selected: bulkSelectState(),
    onToggleAll: handleToggleAll,
    selectMode: selectMode,
    onSelectModeToggle: handleSelectMode,
    promotedActions: promotedBulkActions,
    paginatedSelectAllAction: paginatedSelectAllAction(),
    paginatedSelectAllText: paginatedSelectAllText(),
    actions: bulkActions,
    disabled: loading,
    smallScreen: smallScreen
  })) : null;
  const filterControlMarkup = filterControl ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].FiltersWrapper
  }, filterControl) : null;
  const sortingSelectMarkup = sortOptions && sortOptions.length > 0 && !alternateTool ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].SortWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Select_Select_js__WEBPACK_IMPORTED_MODULE_9__.Select, {
    label: i18n.translate('Polaris.ResourceList.sortingLabel'),
    labelInline: !smallScreen,
    labelHidden: smallScreen,
    options: sortOptions,
    onChange: onSortChange,
    value: sortValue,
    disabled: selectMode
  })) : null;
  const alternateToolMarkup = alternateTool && !sortingSelectMarkup ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].AlternateToolWrapper
  }, alternateTool) : null;
  const headerTitleMarkup = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].HeaderTitleWrapper
  }, headerTitle());
  const selectButtonMarkup = isSelectable ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].SelectButtonWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Button_Button_js__WEBPACK_IMPORTED_MODULE_10__.Button, {
    disabled: selectMode,
    icon: _shopify_polaris_icons__WEBPACK_IMPORTED_MODULE_11__.S,
    onClick: () => handleSelectMode(true)
  }, i18n.translate('Polaris.ResourceList.selectButtonText'))) : null;
  const checkableButtonMarkup = isSelectable ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].CheckableButtonWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_CheckableButton_CheckableButton_js__WEBPACK_IMPORTED_MODULE_12__.CheckableButton, {
    accessibilityLabel: bulkActionsAccessibilityLabel(),
    label: headerTitle(),
    onToggleAll: handleToggleAll,
    plain: true,
    disabled: loading
  })) : null;
  const needsHeader = isSelectable || sortOptions && sortOptions.length > 0 || alternateTool;
  const headerWrapperOverlay = loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-overlay"]
  }) : null;
  const showEmptyState = emptyState && !itemsExist && !loading;
  const showEmptySearchState = !showEmptyState && filterControl && !itemsExist && !loading;

  var _ref = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_EventListener_EventListener_js__WEBPACK_IMPORTED_MODULE_13__.EventListener, {
    event: "resize",
    handler: handleResize
  });

  const headerMarkup = !showEmptyState && showHeader !== false && !showEmptySearchState && (showHeader || needsHeader) && listRef.current && /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].HeaderOuterWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Sticky_Sticky_js__WEBPACK_IMPORTED_MODULE_14__.Sticky, {
    boundingElement: listRef.current
  }, isSticky => {
    const headerClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_15__.classNames)(_ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].HeaderWrapper, sortOptions && sortOptions.length > 0 && !alternateTool && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-hasSort"], alternateTool && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-hasAlternateTool"], isSelectable && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-hasSelect"], loading && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-disabled"], isSelectable && selectMode && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-inSelectMode"], isSticky && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["HeaderWrapper-isSticky"]);
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: headerClassName
    }, _ref, headerWrapperOverlay, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].HeaderContentWrapper
    }, headerTitleMarkup, checkableButtonMarkup, alternateToolMarkup, sortingSelectMarkup, selectButtonMarkup), bulkActionsMarkup);
  }));
  const emptySearchStateMarkup = showEmptySearchState ? emptySearchState || /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].EmptySearchResultWrapper
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_EmptySearchResult_EmptySearchResult_js__WEBPACK_IMPORTED_MODULE_16__.EmptySearchResult, Object.assign({}, emptySearchResultText, {
    withIllustration: true
  }))) : null;
  const emptyStateMarkup = showEmptyState ? emptyState : null;
  const defaultTopPadding = 8;
  const topPadding = loadingPosition > 0 ? loadingPosition : defaultTopPadding;
  const spinnerStyle = {
    paddingTop: `${topPadding}px`
  };
  const spinnerSize = items.length < 2 ? 'small' : 'large';
  const loadingOverlay = loading ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].SpinnerContainer,
    style: spinnerStyle
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Spinner_Spinner_js__WEBPACK_IMPORTED_MODULE_17__.Spinner, {
    size: spinnerSize,
    accessibilityLabel: "Items are loading"
  })), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("li", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].LoadingOverlay
  })) : null;
  const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_15__.classNames)(_ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].ItemWrapper, loading && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"]["ItemWrapper-isLoading"]);
  const loadingWithoutItemsMarkup = loading && !itemsExist ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: className,
    tabIndex: -1
  }, loadingOverlay) : null;
  const resourceListClassName = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_15__.classNames)(_ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].ResourceList, loading && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].disabledPointerEvents, selectMode && _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].disableTextSelection);
  const listMarkup = itemsExist ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("ul", {
    className: resourceListClassName,
    ref: listRef,
    "aria-live": "polite",
    "aria-busy": loading
  }, loadingOverlay, react__WEBPACK_IMPORTED_MODULE_0__.Children.toArray(items.map(renderItemWithId))) : null;
  const context = {
    selectable: isSelectable,
    selectedItems,
    selectMode,
    resourceName,
    loading,
    onSelectionChange: handleSelectionChange,
    registerCheckableButtons: handleCheckableButtonRegistration
  };
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_utilities_resource_list_context_js__WEBPACK_IMPORTED_MODULE_18__.ResourceListContext.Provider, {
    value: context
  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
    className: _ResourceList_scss_js__WEBPACK_IMPORTED_MODULE_7__["default"].ResourceListWrapper
  }, filterControlMarkup, headerMarkup, listMarkup, emptySearchStateMarkup, emptyStateMarkup, loadingWithoutItemsMarkup));
};
ResourceList.Item = _ResourceItem_ResourceItem_js__WEBPACK_IMPORTED_MODULE_6__.ResourceItem;




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.scss.js":
/*!*********************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.scss.js ***!
  \*********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "FiltersWrapper": "Polaris-ResourceList__FiltersWrapper",
  "ResourceList": "Polaris-ResourceList",
  "HeaderOuterWrapper": "Polaris-ResourceList__HeaderOuterWrapper",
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
  "BulkActionsWrapper": "Polaris-ResourceList__BulkActionsWrapper",
  "CheckableButtonWrapper": "Polaris-ResourceList__CheckableButtonWrapper",
  "SelectButtonWrapper": "Polaris-ResourceList__SelectButtonWrapper",
  "EmptySearchResultWrapper": "Polaris-ResourceList__EmptySearchResultWrapper",
  "ResourceListWrapper": "Polaris-ResourceList__ResourceListWrapper",
  "ItemWrapper": "Polaris-ResourceList__ItemWrapper",
  "ItemWrapper-isLoading": "Polaris-ResourceList__ItemWrapper--isLoading",
  "SpinnerContainer": "Polaris-ResourceList__SpinnerContainer",
  "LoadingOverlay": "Polaris-ResourceList__LoadingOverlay",
  "DisabledPointerEvents": "Polaris-ResourceList__DisabledPointerEvents",
  "disableTextSelection": "Polaris-ResourceList--disableTextSelection"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Sticky/Sticky.js":
/*!****************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Sticky/Sticky.js ***!
  \****************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "Sticky": () => (/* binding */ Sticky)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_sticky_manager_hooks_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../utilities/sticky-manager/hooks.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/sticky-manager/hooks.js");
/* harmony import */ var _utilities_geometry_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/geometry.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/geometry.js");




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
    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      ref: this.setPlaceHolderNode
    }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("div", {
      ref: this.setStickyNode,
      style: style
    }, childrenContent));
  }

} // This should have a typeguard instead of using Function
// eslint-disable-next-line @typescript-eslint/ban-types


function isFunction(arg) {
  return typeof arg === 'function';
}

function Sticky(props) {
  const stickyManager = (0,_utilities_sticky_manager_hooks_js__WEBPACK_IMPORTED_MODULE_2__.useStickyManager)();
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(StickyInner, Object.assign({}, props, {
    stickyManager: stickyManager
  }));
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js":
/*!**********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js ***!
  \**********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "Thumbnail": () => (/* binding */ Thumbnail)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _utilities_css_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utilities/css.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/css.js");
/* harmony import */ var _Image_Image_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../Image/Image.js */ "./node_modules/@shopify/polaris/dist/esm/components/Image/Image.js");
/* harmony import */ var _Icon_Icon_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../Icon/Icon.js */ "./node_modules/@shopify/polaris/dist/esm/components/Icon/Icon.js");
/* harmony import */ var _Thumbnail_scss_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./Thumbnail.scss.js */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.scss.js");






function Thumbnail({
  source,
  alt,
  size = 'medium'
}) {
  const className = (0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.classNames)(_Thumbnail_scss_js__WEBPACK_IMPORTED_MODULE_2__["default"].Thumbnail, size && _Thumbnail_scss_js__WEBPACK_IMPORTED_MODULE_2__["default"][(0,_utilities_css_js__WEBPACK_IMPORTED_MODULE_1__.variationName)('size', size)]);
  const content = typeof source === 'string' ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Image_Image_js__WEBPACK_IMPORTED_MODULE_3__.Image, {
    alt: alt,
    source: source
  }) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_Icon_Icon_js__WEBPACK_IMPORTED_MODULE_4__.Icon, {
    accessibilityLabel: alt,
    source: source
  });
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("span", {
    className: className
  }, content);
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.scss.js":
/*!***************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.scss.js ***!
  \***************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var styles = {
  "Thumbnail": "Polaris-Thumbnail",
  "sizeSmall": "Polaris-Thumbnail--sizeSmall",
  "sizeMedium": "Polaris-Thumbnail--sizeMedium",
  "sizeLarge": "Polaris-Thumbnail--sizeLarge"
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (styles);


/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/clamp.js":
/*!*******************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/clamp.js ***!
  \*******************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "clamp": () => (/* binding */ clamp)
/* harmony export */ });
function clamp(number, min, max) {
  if (number < min) return min;
  if (number > max) return max;
  return number;
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/types.js":
/*!*********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/resource-list/types.js ***!
  \*********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "SELECT_ALL_ITEMS": () => (/* binding */ SELECT_ALL_ITEMS)
/* harmony export */ });
const SELECT_ALL_ITEMS = 'All';




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/sticky-manager/hooks.js":
/*!**********************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/sticky-manager/hooks.js ***!
  \**********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "useStickyManager": () => (/* binding */ useStickyManager)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _errors_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../errors.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/errors.js");
/* harmony import */ var _context_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./context.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/sticky-manager/context.js");




function useStickyManager() {
  const stickyManager = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_context_js__WEBPACK_IMPORTED_MODULE_1__.StickyManagerContext);

  if (!stickyManager) {
    throw new _errors_js__WEBPACK_IMPORTED_MODULE_2__.MissingAppProviderError('No StickyManager was provided.');
  }

  return stickyManager;
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/use-component-did-mount.js":
/*!*************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/use-component-did-mount.js ***!
  \*************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "useComponentDidMount": () => (/* binding */ useComponentDidMount)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _use_is_after_initial_mount_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./use-is-after-initial-mount.js */ "./node_modules/@shopify/polaris/dist/esm/utilities/use-is-after-initial-mount.js");



/**
 * Similarly to the life-cycle method componentDidMount, useComponentDidMount
 * will be invoked after the component has mounted, and only the initial mount.
 * @param callback Defines a callback to invoke once the component has
 * initially mounted.
 * @example
 * function Playground({active}) {
 *  useComponentDidMount(() => {
 *    if (active) {
 *      console.warning(`Component has mounted.`);
 *    }
 *  });
 *
 *  return null;
 * }
 */

function useComponentDidMount(callback) {
  const isAfterInitialMount = (0,_use_is_after_initial_mount_js__WEBPACK_IMPORTED_MODULE_1__.useIsAfterInitialMount)();
  const hasInvokedLifeCycle = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(false);

  if (isAfterInitialMount && !hasInvokedLifeCycle.current) {
    hasInvokedLifeCycle.current = true;
    return callback();
  }
}




/***/ }),

/***/ "./node_modules/@shopify/polaris/dist/esm/utilities/use-lazy-ref.js":
/*!**************************************************************************!*\
  !*** ./node_modules/@shopify/polaris/dist/esm/utilities/use-lazy-ref.js ***!
  \**************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "useLazyRef": () => (/* binding */ useLazyRef)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");


const UNIQUE_IDENTIFIER = Symbol('unique_identifier');
/**
 * useLazyRef provides a lazy initial value, similar to lazy
 * initial state the initialValue is the value used during
 * initialization and disregarded after that. Use this hook
 * for expensive initialization.
 * @param initialValue - A function that will return the initial
 * value and be disregarded after that
 * @returns MutableRefObject<T> - Returns a ref object with the
 * results from invoking initial value
 * @example
 * function ComponentExample() {
 *  const title = useLazyRef(() => someExpensiveComputation());
 *  return <h1>{title.current}</h1>;
 * }
 */

function useLazyRef(initialValue) {
  const lazyRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(UNIQUE_IDENTIFIER);

  if (lazyRef.current === UNIQUE_IDENTIFIER) {
    lazyRef.current = initialValue();
  }

  return lazyRef;
}




/***/ }),

/***/ "./resources/js/src/Constants/constants.js":
/*!*************************************************!*\
  !*** ./resources/js/src/Constants/constants.js ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var slugs = {
  FEDEX_SLUG: 'Fedex',
  GC_SLUG: 'TmsLogistics',
  CDN_SLUG: 'CdnLogistics',
  ESTES_SLUG: 'Estes',
  FEDEX_SMALL: 'FedexSmall',
  SAIA_SLUG: 'Saia',
  DAYLIGHT_SLUG: 'Daylight',
  TQL_SLUG: 'Tql',
  FREIGHTQUOTE_SLUG: 'FreightQuote',
  TRINET_SLUG: 'TrinetSmall',
  REDHAWK_SLUG: 'Redhawk',
  ECHO_SLUG: 'EchoLogistics',
  UPSSMALL_SLUG: 'UpsSmall',
  USPSSMALL_SLUG: 'UspsSmall'
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (slugs);

/***/ }),

/***/ "./resources/js/src/Hooks/useSubmit.js":
/*!*********************************************!*\
  !*** ./resources/js/src/Hooks/useSubmit.js ***!
  \*********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }


var useSubmit = function useSubmit() {
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    providerRoute = _useSelector.providerRoute,
    shopOrigin = _useSelector.shopOrigin;
  var capitalizeString = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (str) {
    return str[0].toUpperCase() + str.substring(1);
  }, []);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (connection_settings, testType) {
    var keys = Object.keys(connection_settings);
    for (var _i = 0, _keys = keys; _i < _keys.length; _i++) {
      var key = _keys[_i];
      var field = key,
        str = '';
      if (connection_settings[key] && _typeof(connection_settings[key]) === 'object' && Object.values(connection_settings[key]).includes('')) {
        str = key === 'billing_address' ? 'Billing address' : 'Physical address';
        return {
          settings: connection_settings,
          error: true,
          message: str + ' is required.'
        };
      }
      if ((connection_settings[key] === null || connection_settings[key] === '') && key !== 'third_party_account_number' && key !== 'hub_id' && key !== 'client_secret') {
        if (field.toLowerCase().includes('api')) str = field = 'API ' + field.toLowerCase().substring(3);
        if (field.toLowerCase().includes('id')) str = field = field.toLowerCase().substring(0, field.indexOf('_') + 1) + ' ID';
        if (field.indexOf('_') > 0) {
          field = field.split('_');
          str = capitalizeString(field[0]);
          field.shift();
          var _iterator = _createForOfIteratorHelper(field),
            _step;
          try {
            for (_iterator.s(); !(_step = _iterator.n()).done;) {
              var f = _step.value;
              str += ' ' + f;
            }
          } catch (err) {
            _iterator.e(err);
          } finally {
            _iterator.f();
          }
        } else if (!field.toLowerCase().includes('api')) str = capitalizeString(field);
        return {
          settings: connection_settings,
          error: true,
          message: str + ' is required.'
        };
      }
    }
    var settings = _objectSpread(_objectSpread({}, connection_settings), {}, {
      store_url: shopOrigin
    });
    if (testType === 1) {
      var _settings;
      (_settings = settings) === null || _settings === void 0 ? true : delete _settings.installed_provider_id;
      settings = _objectSpread(_objectSpread({}, settings), {}, {
        testType: testType
      });
    }
    if (testType === null) {
      settings.provider_id = providerRoute.id;
      if (providerRoute !== null && providerRoute !== void 0 && providerRoute.installed_provider_id) {
        settings.installed_provider_id = providerRoute.installed_provider_id;
        settings.action = 'edit_provider';
      }
    }
    return {
      settings: settings,
      error: false
    };
  }, [capitalizeString, providerRoute.id, providerRoute.installed_provider_id, shopOrigin]);
  return handleSubmit;
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (useSubmit);

/***/ }),

/***/ "./resources/js/src/components/Pages/Providers.js":
/*!********************************************************!*\
  !*** ./resources/js/src/components/Pages/Providers.js ***!
  \********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Page/Page.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Card/Card.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/ResourceList/ResourceList.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Filters/Filters.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextStyle/TextStyle.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Loading/Loading.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Modal/Modal.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/EmptyState/EmptyState.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _shopify_polaris_dist_styles_css__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris/dist/styles.css */ "./node_modules/@shopify/polaris/dist/styles.css");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _components_PageSkeleton__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../components/PageSkeleton */ "./resources/js/src/components/PageSkeleton.js");
/* harmony import */ var _utils_helper__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./../../utils/helper */ "./resources/js/src/utils/helper.js");
/* harmony import */ var _utils_ModalComponent__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./../../utils/ModalComponent */ "./resources/js/src/utils/ModalComponent.js");
/* harmony import */ var _index__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../index */ "./resources/js/src/index.js");
/* harmony import */ var _utils_ProviderComponent__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./../../utils/ProviderComponent */ "./resources/js/src/utils/ProviderComponent.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return exports; }; var exports = {}, Op = Object.prototype, hasOwn = Op.hasOwnProperty, defineProperty = Object.defineProperty || function (obj, key, desc) { obj[key] = desc.value; }, $Symbol = "function" == typeof Symbol ? Symbol : {}, iteratorSymbol = $Symbol.iterator || "@@iterator", asyncIteratorSymbol = $Symbol.asyncIterator || "@@asyncIterator", toStringTagSymbol = $Symbol.toStringTag || "@@toStringTag"; function define(obj, key, value) { return Object.defineProperty(obj, key, { value: value, enumerable: !0, configurable: !0, writable: !0 }), obj[key]; } try { define({}, ""); } catch (err) { define = function define(obj, key, value) { return obj[key] = value; }; } function wrap(innerFn, outerFn, self, tryLocsList) { var protoGenerator = outerFn && outerFn.prototype instanceof Generator ? outerFn : Generator, generator = Object.create(protoGenerator.prototype), context = new Context(tryLocsList || []); return defineProperty(generator, "_invoke", { value: makeInvokeMethod(innerFn, self, context) }), generator; } function tryCatch(fn, obj, arg) { try { return { type: "normal", arg: fn.call(obj, arg) }; } catch (err) { return { type: "throw", arg: err }; } } exports.wrap = wrap; var ContinueSentinel = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var IteratorPrototype = {}; define(IteratorPrototype, iteratorSymbol, function () { return this; }); var getProto = Object.getPrototypeOf, NativeIteratorPrototype = getProto && getProto(getProto(values([]))); NativeIteratorPrototype && NativeIteratorPrototype !== Op && hasOwn.call(NativeIteratorPrototype, iteratorSymbol) && (IteratorPrototype = NativeIteratorPrototype); var Gp = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(IteratorPrototype); function defineIteratorMethods(prototype) { ["next", "throw", "return"].forEach(function (method) { define(prototype, method, function (arg) { return this._invoke(method, arg); }); }); } function AsyncIterator(generator, PromiseImpl) { function invoke(method, arg, resolve, reject) { var record = tryCatch(generator[method], generator, arg); if ("throw" !== record.type) { var result = record.arg, value = result.value; return value && "object" == _typeof(value) && hasOwn.call(value, "__await") ? PromiseImpl.resolve(value.__await).then(function (value) { invoke("next", value, resolve, reject); }, function (err) { invoke("throw", err, resolve, reject); }) : PromiseImpl.resolve(value).then(function (unwrapped) { result.value = unwrapped, resolve(result); }, function (error) { return invoke("throw", error, resolve, reject); }); } reject(record.arg); } var previousPromise; defineProperty(this, "_invoke", { value: function value(method, arg) { function callInvokeWithMethodAndArg() { return new PromiseImpl(function (resolve, reject) { invoke(method, arg, resolve, reject); }); } return previousPromise = previousPromise ? previousPromise.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(innerFn, self, context) { var state = "suspendedStart"; return function (method, arg) { if ("executing" === state) throw new Error("Generator is already running"); if ("completed" === state) { if ("throw" === method) throw arg; return doneResult(); } for (context.method = method, context.arg = arg;;) { var delegate = context.delegate; if (delegate) { var delegateResult = maybeInvokeDelegate(delegate, context); if (delegateResult) { if (delegateResult === ContinueSentinel) continue; return delegateResult; } } if ("next" === context.method) context.sent = context._sent = context.arg;else if ("throw" === context.method) { if ("suspendedStart" === state) throw state = "completed", context.arg; context.dispatchException(context.arg); } else "return" === context.method && context.abrupt("return", context.arg); state = "executing"; var record = tryCatch(innerFn, self, context); if ("normal" === record.type) { if (state = context.done ? "completed" : "suspendedYield", record.arg === ContinueSentinel) continue; return { value: record.arg, done: context.done }; } "throw" === record.type && (state = "completed", context.method = "throw", context.arg = record.arg); } }; } function maybeInvokeDelegate(delegate, context) { var methodName = context.method, method = delegate.iterator[methodName]; if (undefined === method) return context.delegate = null, "throw" === methodName && delegate.iterator["return"] && (context.method = "return", context.arg = undefined, maybeInvokeDelegate(delegate, context), "throw" === context.method) || "return" !== methodName && (context.method = "throw", context.arg = new TypeError("The iterator does not provide a '" + methodName + "' method")), ContinueSentinel; var record = tryCatch(method, delegate.iterator, context.arg); if ("throw" === record.type) return context.method = "throw", context.arg = record.arg, context.delegate = null, ContinueSentinel; var info = record.arg; return info ? info.done ? (context[delegate.resultName] = info.value, context.next = delegate.nextLoc, "return" !== context.method && (context.method = "next", context.arg = undefined), context.delegate = null, ContinueSentinel) : info : (context.method = "throw", context.arg = new TypeError("iterator result is not an object"), context.delegate = null, ContinueSentinel); } function pushTryEntry(locs) { var entry = { tryLoc: locs[0] }; 1 in locs && (entry.catchLoc = locs[1]), 2 in locs && (entry.finallyLoc = locs[2], entry.afterLoc = locs[3]), this.tryEntries.push(entry); } function resetTryEntry(entry) { var record = entry.completion || {}; record.type = "normal", delete record.arg, entry.completion = record; } function Context(tryLocsList) { this.tryEntries = [{ tryLoc: "root" }], tryLocsList.forEach(pushTryEntry, this), this.reset(!0); } function values(iterable) { if (iterable) { var iteratorMethod = iterable[iteratorSymbol]; if (iteratorMethod) return iteratorMethod.call(iterable); if ("function" == typeof iterable.next) return iterable; if (!isNaN(iterable.length)) { var i = -1, next = function next() { for (; ++i < iterable.length;) { if (hasOwn.call(iterable, i)) return next.value = iterable[i], next.done = !1, next; } return next.value = undefined, next.done = !0, next; }; return next.next = next; } } return { next: doneResult }; } function doneResult() { return { value: undefined, done: !0 }; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, defineProperty(Gp, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), defineProperty(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, toStringTagSymbol, "GeneratorFunction"), exports.isGeneratorFunction = function (genFun) { var ctor = "function" == typeof genFun && genFun.constructor; return !!ctor && (ctor === GeneratorFunction || "GeneratorFunction" === (ctor.displayName || ctor.name)); }, exports.mark = function (genFun) { return Object.setPrototypeOf ? Object.setPrototypeOf(genFun, GeneratorFunctionPrototype) : (genFun.__proto__ = GeneratorFunctionPrototype, define(genFun, toStringTagSymbol, "GeneratorFunction")), genFun.prototype = Object.create(Gp), genFun; }, exports.awrap = function (arg) { return { __await: arg }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, asyncIteratorSymbol, function () { return this; }), exports.AsyncIterator = AsyncIterator, exports.async = function (innerFn, outerFn, self, tryLocsList, PromiseImpl) { void 0 === PromiseImpl && (PromiseImpl = Promise); var iter = new AsyncIterator(wrap(innerFn, outerFn, self, tryLocsList), PromiseImpl); return exports.isGeneratorFunction(outerFn) ? iter : iter.next().then(function (result) { return result.done ? result.value : iter.next(); }); }, defineIteratorMethods(Gp), define(Gp, toStringTagSymbol, "Generator"), define(Gp, iteratorSymbol, function () { return this; }), define(Gp, "toString", function () { return "[object Generator]"; }), exports.keys = function (val) { var object = Object(val), keys = []; for (var key in object) { keys.push(key); } return keys.reverse(), function next() { for (; keys.length;) { var key = keys.pop(); if (key in object) return next.value = key, next.done = !1, next; } return next.done = !0, next; }; }, exports.values = values, Context.prototype = { constructor: Context, reset: function reset(skipTempReset) { if (this.prev = 0, this.next = 0, this.sent = this._sent = undefined, this.done = !1, this.delegate = null, this.method = "next", this.arg = undefined, this.tryEntries.forEach(resetTryEntry), !skipTempReset) for (var name in this) { "t" === name.charAt(0) && hasOwn.call(this, name) && !isNaN(+name.slice(1)) && (this[name] = undefined); } }, stop: function stop() { this.done = !0; var rootRecord = this.tryEntries[0].completion; if ("throw" === rootRecord.type) throw rootRecord.arg; return this.rval; }, dispatchException: function dispatchException(exception) { if (this.done) throw exception; var context = this; function handle(loc, caught) { return record.type = "throw", record.arg = exception, context.next = loc, caught && (context.method = "next", context.arg = undefined), !!caught; } for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i], record = entry.completion; if ("root" === entry.tryLoc) return handle("end"); if (entry.tryLoc <= this.prev) { var hasCatch = hasOwn.call(entry, "catchLoc"), hasFinally = hasOwn.call(entry, "finallyLoc"); if (hasCatch && hasFinally) { if (this.prev < entry.catchLoc) return handle(entry.catchLoc, !0); if (this.prev < entry.finallyLoc) return handle(entry.finallyLoc); } else if (hasCatch) { if (this.prev < entry.catchLoc) return handle(entry.catchLoc, !0); } else { if (!hasFinally) throw new Error("try statement without catch or finally"); if (this.prev < entry.finallyLoc) return handle(entry.finallyLoc); } } } }, abrupt: function abrupt(type, arg) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.tryLoc <= this.prev && hasOwn.call(entry, "finallyLoc") && this.prev < entry.finallyLoc) { var finallyEntry = entry; break; } } finallyEntry && ("break" === type || "continue" === type) && finallyEntry.tryLoc <= arg && arg <= finallyEntry.finallyLoc && (finallyEntry = null); var record = finallyEntry ? finallyEntry.completion : {}; return record.type = type, record.arg = arg, finallyEntry ? (this.method = "next", this.next = finallyEntry.finallyLoc, ContinueSentinel) : this.complete(record); }, complete: function complete(record, afterLoc) { if ("throw" === record.type) throw record.arg; return "break" === record.type || "continue" === record.type ? this.next = record.arg : "return" === record.type ? (this.rval = this.arg = record.arg, this.method = "return", this.next = "end") : "normal" === record.type && afterLoc && (this.next = afterLoc), ContinueSentinel; }, finish: function finish(finallyLoc) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.finallyLoc === finallyLoc) return this.complete(entry.completion, entry.afterLoc), resetTryEntry(entry), ContinueSentinel; } }, "catch": function _catch(tryLoc) { for (var i = this.tryEntries.length - 1; i >= 0; --i) { var entry = this.tryEntries[i]; if (entry.tryLoc === tryLoc) { var record = entry.completion; if ("throw" === record.type) { var thrown = record.arg; resetTryEntry(entry); } return thrown; } } throw new Error("illegal catch attempt"); }, delegateYield: function delegateYield(iterable, resultName, nextLoc) { return this.delegate = { iterator: values(iterable), resultName: resultName, nextLoc: nextLoc }, "next" === this.method && (this.arg = undefined), ContinueSentinel; } }, exports; }
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }
function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }













function Providers() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState2 = _slicedToArray(_useState, 2),
    manageProviderActive = _useState2[0],
    setManageProviderActive = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState4 = _slicedToArray(_useState3, 2),
    taggedWith = _useState4[0],
    setTaggedWith = _useState4[1],
    _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null),
    _useState6 = _slicedToArray(_useState5, 2),
    queryValue = _useState6[0],
    setQueryValue = _useState6[1],
    _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState8 = _slicedToArray(_useState7, 2),
    search = _useState8[0],
    setSearch = _useState8[1],
    _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0),
    _useState10 = _slicedToArray(_useState9, 2),
    component = _useState10[0],
    setComponent = _useState10[1],
    _useState11 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState12 = _slicedToArray(_useState11, 2),
    loaderId = _useState12[0],
    setLoaderId = _useState12[1];
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    providers = _useSelector.providers,
    shopOrigin = _useSelector.shopOrigin,
    installedProviders = _useSelector.installedProviders,
    alertMessageType = _useSelector.alertMessageType,
    filteredInstalledProviders = _useSelector.filteredInstalledProviders,
    filteredProviders = _useSelector.filteredProviders,
    modal = _useSelector.modal;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (!installedProviders && shopOrigin) dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_4__.getInstalledProviders)(shopOrigin));
    if (!providers && shopOrigin) dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_4__.getProviders)());
    return function () {
      return dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.toggleModalDisplay)(false, ''));
    };
  }, [dispatch, shopOrigin, providers, installedProviders]);
  var toggleManageProviderActive = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    return setManageProviderActive(function (manageProviderActive) {
      return !manageProviderActive;
    });
  }, []);
  var loadComponent = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)( /*#__PURE__*/function () {
    var _ref = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(slug, action) {
      var _yield$axios$post, data;
      return _regeneratorRuntime().wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              if (!(action === 'edit')) {
                _context.next = 4;
                break;
              }
              setComponent((0,_utils_ProviderComponent__WEBPACK_IMPORTED_MODULE_9__.providerComponent)(slug));
              _context.next = 19;
              break;
            case 4:
              if (!(action === 'add')) {
                _context.next = 19;
                break;
              }
              setComponent(null);
              _context.prev = 6;
              dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, null, 'loading'));
              _context.next = 10;
              return _index__WEBPACK_IMPORTED_MODULE_8__["default"].post('is_allowed_to_add_provider', {
                store_url: shopOrigin
              });
            case 10:
              _yield$axios$post = _context.sent;
              data = _yield$axios$post.data;
              if (!data.error) setComponent((0,_utils_ProviderComponent__WEBPACK_IMPORTED_MODULE_9__.providerComponent)(slug));
              dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(data.error, data.message, data.error ? 'error' : 'success'));
              _context.next = 19;
              break;
            case 16:
              _context.prev = 16;
              _context.t0 = _context["catch"](6);
              dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, '', null));
            case 19:
            case "end":
              return _context.stop();
          }
        }
      }, _callee, null, [[6, 16]]);
    }));
    return function (_x2, _x3) {
      return _ref.apply(this, arguments);
    };
  }(), [dispatch, shopOrigin]);
  var handleQueryValueChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (value) {
    return setQueryValue(value);
  }, []);
  var handleTaggedWithRemove = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    return setTaggedWith(null);
  }, []);
  var handleQueryValueRemove = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    setQueryValue(null);
    dispatch({
      type: 'FILTER_INSTALLED_PROVIDERS',
      payload: ''
    });
  }, [dispatch]);
  var handleClearAll = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    handleTaggedWithRemove();
    handleQueryValueRemove();
  }, [handleQueryValueRemove, handleTaggedWithRemove]);
  var filters = [];
  var appliedFilters = !(0,_utils_helper__WEBPACK_IMPORTED_MODULE_6__.isEmpty)(taggedWith) ? [{
    key: 'taggedWith',
    label: (0,_utils_helper__WEBPACK_IMPORTED_MODULE_6__.disambiguateLabel)('taggedWith', taggedWith),
    onRemove: handleTaggedWithRemove
  }] : [];
  var selectedInstalledProviders = filteredInstalledProviders !== null && filteredInstalledProviders !== void 0 ? filteredInstalledProviders : installedProviders;
  var selectedProviders = filteredProviders !== null && filteredProviders !== void 0 ? filteredProviders : providers;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Page, {
    title: "Providers",
    primaryAction: {
      content: 'Add provider',
      onAction: toggleManageProviderActive
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Card, {
      children: [installedProviders ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.ResourceList, {
        resourceName: {
          singular: 'provider',
          plural: 'providers'
        },
        filterControl: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_14__.Filters, {
          disabled: !installedProviders.length,
          queryPlaceholder: "Filter by nickname",
          queryValue: queryValue,
          filters: filters,
          appliedFilters: appliedFilters,
          onQueryChange: function onQueryChange(value) {
            handleQueryValueChange(value);
            dispatch({
              type: 'FILTER_INSTALLED_PROVIDERS',
              payload: value
            });
          },
          onQueryClear: handleQueryValueRemove,
          onClearAll: handleClearAll
        }),
        items: selectedInstalledProviders
        /* &&
        [
        	...selectedInstalledProviders.filter(
        		sp => sp.status === 1
        	),
        	...selectedInstalledProviders.filter(
        		sp => sp.status === 0
        	),
        ] */ && selectedInstalledProviders.map(function (provider) {
          return {
            nickname: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("span", {
              children: provider.nickname
            }),
            provider: {
              provider: provider
            },
            carrier_image: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("img", {
              style: {
                width: '120px'
              },
              alt: provider.name,
              src: "images/".concat(provider.image)
            }),
            action: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("span", {
              style: {
                marginRight: provider.status === 1 ? '-14px' : 'auto'
              },
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.Button, {
                plain: true,
                size: "slim",
                onClick: function onClick() {
                  setLoaderId('edit');
                  loadComponent(provider.slug, 'edit');
                  dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_4__.getProviderConnectionSettings)(provider.uuid));
                  dispatch({
                    type: 'SET_PROVIDER_ROUTE',
                    payload: {
                      route: provider.route,
                      id: provider.id,
                      installed_provider_id: provider.uuid
                    }
                  });
                  dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.toggleModalDisplay)(true, 'PROVIDER_MODAL'));
                },
                children: "Edit"
              }, provider.nickname)
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("span", {
              style: {
                margin: '0 20px'
              },
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.Button, {
                destructive: provider.status === 1,
                id: provider.uuid,
                size: "slim",
                onClick: function onClick() {
                  setLoaderId(provider.uuid);
                  dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_4__.updateInstalledProviderStatus)(provider.uuid, provider.status === 0 ? 1 : 0, shopOrigin));
                },
                loading: alertMessageType === 'loading' && loaderId === provider.uuid,
                children: provider.status === 1 ? 'Deactivate' : 'Activate'
              }, provider.uuid)
            })]
          };
        }),
        renderItem: function renderItem(item) {
          var action = item.action,
            carrier_image = item.carrier_image,
            nickname = item.nickname;
          return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("div", {
            className: 'provider-list',
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.ResourceList.Item, {
              media: carrier_image,
              id: Math.random() * 99999 + nickname,
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsxs)("div", {
                className: 'row align-items-center',
                style: {
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                },
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("div", {
                  style: {
                    marginLeft: '3rem'
                  },
                  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.TextStyle, {
                    variation: "strong",
                    children: nickname
                  })
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_17__.Stack, {
                  alignment: "center",
                  children: action
                })]
              })
            }, Math.random() * 99999 + nickname)
          }, Math.random() * 99999 + nickname);
        }
      }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_components_PageSkeleton__WEBPACK_IMPORTED_MODULE_5__["default"], {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_18__.Loading, {})
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_19__.Modal, {
        open: manageProviderActive,
        onClose: toggleManageProviderActive,
        title: "Manage Providers",
        secondaryActions: [{
          content: 'Cancel',
          onAction: toggleManageProviderActive
        }],
        large: false,
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_19__.Modal.Section, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("div", {
            style: {
              margin: '10px'
            },
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_20__.TextField, {
              placeholder: "Search providers",
              type: "search",
              disabled: !providers.length,
              value: search,
              onChange: function onChange(value) {
                setSearch(value);
                dispatch({
                  type: 'FILTER_PROVIDERS',
                  payload: value
                });
              },
              clearButton: true,
              onClearButtonClick: function onClearButtonClick() {
                setSearch('');
                dispatch({
                  type: 'FILTER_PROVIDERS',
                  payload: ''
                });
              }
            })
          }), selectedProviders && selectedProviders.length > 0 ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.ResourceList, {
            items: selectedProviders && selectedProviders.map(function (provider) {
              return {
                carrier_image: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_21__.Thumbnail, {
                  source: "/images/".concat(provider.image),
                  alt: provider.name
                }),
                name: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_16__.TextStyle, {
                  variation: "strong",
                  children: provider.name
                }),
                nickname: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("span", {
                  children: provider.nickname
                }),
                carrier_desc: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("div", {
                  children: provider.description
                }),
                action: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_15__.Button, {
                  fullWidth: true,
                  primary: true,
                  onClick: function onClick() {
                    setLoaderId(provider.slug);
                    dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.toggleModalDisplay)(true, 'PROVIDER_MODAL'));
                    loadComponent(provider.slug, 'add');
                    dispatch({
                      type: 'SET_PROVIDER_ROUTE',
                      payload: {
                        route: provider.route,
                        id: provider.id
                      }
                    });
                    dispatch({
                      type: 'GET_PROVIDER_CONNECTION_SETTINGS',
                      payload: {}
                    });
                    setSearch('');
                  },
                  loading: component === null && loaderId === provider.slug && alertMessageType === 'loading',
                  children: "Add account"
                })
              };
            }),
            renderItem: function renderItem(item) {
              var action = item.action,
                name = item.name,
                carrier_image = item.carrier_image,
                nickname = item.nickname;
              return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("div", {
                className: 'provider-list',
                children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.ResourceList.Item, {
                  media: carrier_image,
                  id: Math.random() * 99999 + nickname,
                  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsxs)("div", {
                    className: 'row align-items-center mt-3',
                    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("div", {
                      className: 'col-xl-7 col-lg-7 col-md-7 col-xs-12 col-sm-7 text-left',
                      children: name
                    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("div", {
                      className: 'col-xl-5 col-lg-5 col-md-5 col-xs-12 col-sm-5',
                      children: action
                    })]
                  })
                }, Math.random() * 99999 + nickname)
              }, Math.random() * 99999 + nickname);
            }
          }) : (selectedProviders === null || selectedProviders === void 0 ? void 0 : selectedProviders.length) === 0 ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_22__.EmptyState, {
            heading: "No providers found",
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("p", {
              children: "Try changing the search term"
            })
          }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("div", {
            style: {
              textAlign: 'center'
            },
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_23__.Spinner, {
              size: "large"
            })
          })]
        })
      }), (component !== null || loaderId === 'edit') && modal.open && modal.type === 'PROVIDER_MODAL' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_utils_ModalComponent__WEBPACK_IMPORTED_MODULE_7__["default"], {
        title: "Connect Provider",
        secondaryActions: [{
          content: 'Back',
          onAction: function onAction() {
            return dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.toggleModalDisplay)(false, ''));
          }
        }],
        large: true,
        type: "PROVIDER_MODAL",
        onClose: function onClose() {
          return dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.toggleModalDisplay)(false, ''));
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_19__.Modal.Section, {
          children: component !== null ? component : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)("div", {
            style: {
              textAlign: 'center'
            },
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_23__.Spinner, {})
          })
        })
      })]
    })
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(Providers));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/CDN/ConnectionSettings.js":
/*!***********************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/CDN/ConnectionSettings.js ***!
  \***********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      account_number: '',
      username: '',
      password: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have CDN logistics account to use this application. If you don't have one, call CDN Logistics at 800-240-3525, or fill this", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("a", {
        href: "https://www.gocdn.com/contact-us/",
        target: "_blank",
        rel: "noreferrer",
        children: "form"
      }), "."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "../../images/cdn.png",
          alt: "CDN Logistics",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.account_number,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              account_number: value
            }));
          },
          label: "Account number",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.username,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              username: value
            }));
          },
          label: "Username",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.password,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              password: value
            }));
          },
          label: "Password",
          type: "password",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_test",
              onClick: function onClick() {
                setLoaderId('cdn_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_save",
              onClick: function onClick() {
                setLoaderId('cdn_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/DayLight/ConnectionSettings.js":
/*!****************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/DayLight/ConnectionSettings.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      account_number: '',
      username: '',
      password: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have a Daylight LTL Freight account to use this application. if you don't have one, contact Daylight LTL Freight at +1 1-800-468-9999 , or email", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("a", {
        href: "mailto:clientservices@dylt.com",
        target: "_blank",
        rel: "noreferrer",
        children: "clientservices@dylt.com"
      }), "."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "../../carrier_logos/dylt.png",
          alt: "Saia",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          label: "Account number",
          type: "number",
          min: 1,
          value: settingsState.account_number,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              account_number: value
            }));
          },
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Username",
            type: "text",
            value: settingsState.username,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                username: value
              }));
            },
            requiredIndicator: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Password",
            type: "password",
            value: settingsState.password,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                password: value
              }));
            },
            requiredIndicator: true
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "fx_test",
              onClick: function onClick() {
                setLoaderId('fx_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'fx_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "fx_save",
              onClick: function onClick() {
                setLoaderId('fx_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'fx_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/EchoLogistics/ConnectionSettings.js":
/*!*********************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/EchoLogistics/ConnectionSettings.js ***!
  \*********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      api_key: '',
      account_number: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have a freight enabled Echo Global Logistics account to use this application. If you do not have one,", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("a", {
        href: "https://www.echo.com/",
        target: "_blank",
        rel: "noreferrer",
        children: "register online."
      }), "."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "../../images/elog.svg",
          alt: "Echo",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          condensed: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.api_key,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                api_key: value
              }));
            },
            label: "API key",
            type: "text",
            requiredIndicator: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.account_number,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                account_number: value
              }));
            },
            label: "Account number",
            type: "text",
            requiredIndicator: true
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_test",
              onClick: function onClick() {
                setLoaderId('cdn_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_save",
              onClick: function onClick() {
                setLoaderId('cdn_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Estes/ConnectionSettings.js":
/*!*************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Estes/ConnectionSettings.js ***!
  \*************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      customer_number: '',
      username: '',
      password: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have Estes Express account to use this application. If you don't have one, call Estes Express at 866-378-3748, or email", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("a", {
        href: "mailto:customercare@estes-express.com",
        target: "_blank",
        rel: "noreferrer",
        children: "customercare@estes-express.com"
      }), "."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
      className: 'row align-items-center mt-3',
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        className: 'col-xl-1',
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "/carrier_logos/exla.png",
          alt: "Estes Express"
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        className: 'col-xl-11 text-left',
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
          className: "Polaris-TextStyle--variationStrong",
          children: "Estes Express"
        })
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.customer_number,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              customer_number: value
            }));
          },
          label: "Customer number",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.username,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              username: value
            }));
          },
          label: "Username",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.password,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              password: value
            }));
          },
          label: "Password",
          type: "password",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "estes_test",
              onClick: function onClick() {
                setLoaderId('estes_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'estes_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "estes_save",
              onClick: function onClick() {
                setLoaderId('estes_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'estes_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Fedex/ConnectionSettings.js":
/*!*************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Fedex/ConnectionSettings.js ***!
  \*************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Checkbox/Checkbox.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








var address = {
  address: '',
  city: '',
  state: '',
  zip_code: '',
  country: ''
};
function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      meter_number: '',
      authentication_key: '',
      password: '',
      billing_account_number: '',
      shipper_account_number: '',
      // hub_id: '',
      billing_address: address,
      physical_address: address,
      third_party_account_number: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false),
    _useState6 = _slicedToArray(_useState5, 2),
    copyAdress = _useState6[0],
    setCopyAdress = _useState6[1];
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  var copyBillingAdressValues = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (copy) {
    if (copy) {
      var copiedValues = settingsState.billing_address;
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          physical_address: copiedValues
        });
      });
    } else {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), {}, {
          physical_address: address
        });
      });
    }
  }, [settingsState.billing_address]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have a freight enabled FedEx account to use this application. If you do not have one, contact FedEx at 800-463-3339 or", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("a", {
        href: "http://www.fedex.com/us/oadr/",
        target: "_blank",
        rel: "noreferrer",
        children: "register online"
      }), "."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "../../images/fedex.png",
          alt: "Fedex",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.meter_number,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              meter_number: value
            }));
          },
          label: "Meter number",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Authentication key",
            type: "text",
            value: settingsState.authentication_key,
            requiredIndicator: true,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                authentication_key: value
              }));
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Password",
            type: "password",
            value: settingsState.password,
            requiredIndicator: true,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                password: value
              }));
            }
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Billing account number",
            type: "text",
            value: settingsState.billing_account_number,
            requiredIndicator: true,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                billing_account_number: value
              }));
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Shipper account number",
            type: "text",
            value: settingsState.shipper_account_number,
            requiredIndicator: true,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                shipper_account_number: value
              }));
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Billing address",
            type: "text",
            placeholder: "Billing address",
            value: settingsState.billing_address.address,
            requiredIndicator: true,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                billing_address: _objectSpread(_objectSpread({}, settingsState.billing_address), {}, {
                  address: value
                })
              }));
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
            style: {
              marginTop: '2em'
            },
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
              label: "",
              type: "text",
              placeholder: "City",
              value: settingsState.billing_address.city,
              onChange: function onChange(value) {
                return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                  billing_address: _objectSpread(_objectSpread({}, settingsState.billing_address), {}, {
                    city: value
                  })
                }));
              }
            })
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "",
            type: "text",
            placeholder: "State e.g CA",
            value: settingsState.billing_address.state,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                billing_address: _objectSpread(_objectSpread({}, settingsState.billing_address), {}, {
                  state: value
                })
              }));
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "",
            type: "text",
            placeholder: "Zip code",
            value: settingsState.billing_address.zip_code,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                billing_address: _objectSpread(_objectSpread({}, settingsState.billing_address), {}, {
                  zip_code: value
                })
              }));
            }
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "",
            type: "text",
            minLength: 2,
            maxLength: 2,
            placeholder: "Country e.g US",
            value: settingsState.billing_address.country,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                billing_address: _objectSpread(_objectSpread({}, settingsState.billing_address), {}, {
                  country: value
                })
              }));
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Checkbox, {
            label: "Copy billing address to physical address",
            checked: copyAdress,
            onChange: function onChange(checked) {
              setCopyAdress(checked);
              copyBillingAdressValues(checked);
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Physical address",
            type: "text",
            placeholder: "Physical address",
            value: settingsState.physical_address.address,
            requiredIndicator: true,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                physical_address: _objectSpread(_objectSpread({}, settingsState.physical_address), {}, {
                  address: value
                })
              }));
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
            style: {
              marginTop: '2em'
            },
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
              label: "",
              type: "text",
              placeholder: "City",
              value: settingsState.physical_address.city,
              onChange: function onChange(value) {
                return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                  physical_address: _objectSpread(_objectSpread({}, settingsState.physical_address), {}, {
                    city: value
                  })
                }));
              }
            })
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "",
            type: "text",
            placeholder: "State e.g CA",
            value: settingsState.physical_address.state,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                physical_address: _objectSpread(_objectSpread({}, settingsState.physical_address), {}, {
                  state: value
                })
              }));
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "",
            type: "text",
            placeholder: "Zip code",
            value: settingsState.physical_address.zip_code,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                physical_address: _objectSpread(_objectSpread({}, settingsState.physical_address), {}, {
                  zip_code: value
                })
              }));
            }
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "",
            type: "text",
            minLength: 2,
            maxLength: 2,
            placeholder: "Country e.g US",
            value: settingsState.physical_address.country,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                physical_address: _objectSpread(_objectSpread({}, settingsState.physical_address), {}, {
                  country: value
                })
              }));
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Third party account number",
            type: "number",
            value: settingsState.third_party_account_number,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                third_party_account_number: value
              }));
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Button, {
              primary: true,
              id: "fx_test",
              onClick: function onClick() {
                setLoaderId('fx_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'fx_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Button, {
              primary: true,
              id: "fx_save",
              onClick: function onClick() {
                setLoaderId('fx_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'fx_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/FedexSmall/ConnectionSettings.js":
/*!******************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/FedexSmall/ConnectionSettings.js ***!
  \******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Select/Select.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








var hub_id_options = ['Select', '5185 (Allentown)', '5303 (Atlanta)', '5281 (Charlotte)', '5929 (Chino)', '5751 (Dallas)', '5802 (Denver)', '5481 (Detroit)', '5087 (Edison)', '5431 (Grove city)', '5771 (Houston)', '5436 (Groveport Ohio)', '5902 (Los Angeles)', '5465 (Indianapolis)', '5648 (Kansas City)', '5254 (Martinsburg)', '5379 (Memphis)', '5552 (Minneapolis)', '5531 (New Berlin)', '5110 (Newburgh)', '5015 (Northborough)', '5327 (Orlando)', '5194 (Philadelphia)', '5854 (Phoenix)', '5150 (Pittsburgh)', '5958 (Sacramento)', '5843 (Salt Lake City)', '5983 (Seattle)', '5631 (St. Louis)', '5893 (Reno)'];
function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      account_number: '',
      meter_number: '',
      password: '',
      authentication_key: '',
      hub_id: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have a Fedex account to use this application. If you do not have one, contact FedEx at 800-463-3339 or", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("a", {
        href: "http://www.fedex.com/us/oadr/",
        target: "_blank",
        rel: "noreferrer",
        children: "register online"
      }), "."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "../../images/fedex-small.png",
          alt: "FedEx Small",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.account_number,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              account_number: value
            }));
          },
          label: "Account number",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.meter_number,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              meter_number: value
            }));
          },
          label: "Meter number",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Password",
            type: "password",
            value: settingsState.password,
            requiredIndicator: true,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                password: value
              }));
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Authentication key",
            type: "text",
            value: settingsState.authentication_key,
            requiredIndicator: true,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                authentication_key: value
              }));
            }
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Select, {
            label: "Hub ID",
            options: hub_id_options,
            value: settingsState.hub_id,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                hub_id: value
              }));
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Button, {
              primary: true,
              id: "fx_test",
              onClick: function onClick() {
                setLoaderId('fx_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'fx_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Button, {
              primary: true,
              id: "fx_save",
              onClick: function onClick() {
                setLoaderId('fx_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'fx_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/FreightQuoteLtl/ConnectionSettings.js":
/*!***********************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/FreightQuoteLtl/ConnectionSettings.js ***!
  \***********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      username: '',
      password: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have a freight enabled FreightQuote account to use this application. If you do not have one, fill this form to", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("a", {
        href: "https://b2b.freightquote.com/signup.aspx",
        target: "_blank",
        rel: "noreferrer",
        children: "register online."
      }), "."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "../../images/fq.png",
          alt: "FreightQuote",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          condensed: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.username,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                username: value
              }));
            },
            label: "Username",
            type: "text",
            requiredIndicator: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.password,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                password: value
              }));
            },
            label: "Password",
            type: "password",
            requiredIndicator: true
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_test",
              onClick: function onClick() {
                setLoaderId('cdn_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_save",
              onClick: function onClick() {
                setLoaderId('cdn_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/GainConsulting/ConnectionSettings.js":
/*!**********************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/GainConsulting/ConnectionSettings.js ***!
  \**********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      apiKey: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_2__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_3__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Thumbnail, {
          source: "../../images/gainconsulting.png",
          alt: "Gain Consulting",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Form, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          autoFocus: true,
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.TextField, {
          value: settingsState.apiKey,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              apiKey: value
            }));
          },
          label: "API key",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.Button, {
              primary: true,
              id: "tms_test",
              onClick: function onClick() {
                setLoaderId('tms_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'tms_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.Button, {
              primary: true,
              id: "tms_save",
              onClick: function onClick() {
                setLoaderId('tms_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'tms_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Redhawk/ConnectionSettings.js":
/*!***************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Redhawk/ConnectionSettings.js ***!
  \***************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      customer_id: '',
      username: '',
      password: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have a freight enabled Redhawk account to use this application. If you do not have one, fill this form to", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("a", {
        href: "https://redhawk.app/TL3/Account/Register",
        target: "_blank",
        rel: "noreferrer",
        children: "register online."
      }), "."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "../../images/redhawk.png",
          alt: "Redhawk",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.customer_id,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              customer_id: value
            }));
          },
          label: "Customer ID",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          condensed: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.username,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                username: value
              }));
            },
            label: "Username",
            type: "text",
            requiredIndicator: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.password,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                password: value
              }));
            },
            label: "Password",
            type: "password",
            requiredIndicator: true
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_test",
              onClick: function onClick() {
                setLoaderId('cdn_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_save",
              onClick: function onClick() {
                setLoaderId('cdn_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Saia/ConnectionSettings.js":
/*!************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Saia/ConnectionSettings.js ***!
  \************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      account_number: '',
      account_number_postal_code: '',
      third_party_account_number: '',
      username: '',
      password: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have a SAIA LTL Freight account to use this application. if you don't have one, contact SAIA LTL Freight at +1 800-765-7242 , or email", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("a", {
        href: "mailto:customerservice@saia.com",
        target: "_blank",
        rel: "noreferrer",
        children: "customerservice@saia.com"
      }), "."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "../../carrier_logos/saia.png",
          alt: "Saia",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          label: "Account number",
          type: "number",
          min: 1,
          value: settingsState.account_number,
          onChange: function onChange(value) {
            if (value.length < 8) setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              account_number: value
            }));
          },
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          label: "Account number postal code",
          type: "number",
          min: 1,
          value: settingsState.account_number_postal_code,
          onChange: function onChange(value) {
            if (value.length < 8) setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              account_number_postal_code: value
            }));
          },
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Third party account number",
            type: "number",
            min: 1,
            value: settingsState.third_party_account_number,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                third_party_account_number: value
              }));
            }
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Username",
            type: "text",
            value: settingsState.username,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                username: value
              }));
            },
            requiredIndicator: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            label: "Password",
            type: "password",
            value: settingsState.password,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                password: value
              }));
            },
            requiredIndicator: true
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "fx_test",
              onClick: function onClick() {
                setLoaderId('fx_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'fx_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "fx_save",
              onClick: function onClick() {
                setLoaderId('fx_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'fx_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/TQL/ConnectionSettings.js":
/*!***********************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/TQL/ConnectionSettings.js ***!
  \***********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      client_id: '',
      client_secret: '',
      username: '',
      password: '',
      subscription_key: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have a freight enabled TQL account to use this application. If you do not have one, fill this form to", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("a", {
        href: "https://register.tql.com/",
        target: "_blank",
        rel: "noreferrer",
        children: "register online."
      }), "."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "../../images/tql.png",
          alt: "TQL",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          condensed: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.client_id,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                client_id: value
              }));
            },
            label: "Client ID",
            type: "text",
            requiredIndicator: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.client_secret,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                client_secret: value
              }));
            },
            label: "Client secret",
            type: "text"
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          condensed: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.username,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                username: value
              }));
            },
            label: "Username",
            type: "text",
            requiredIndicator: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.password,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                password: value
              }));
            },
            label: "Password",
            type: "password",
            requiredIndicator: true
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.subscription_key,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              subscription_key: value
            }));
          },
          label: "Subscription key",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_test",
              onClick: function onClick() {
                setLoaderId('cdn_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_save",
              onClick: function onClick() {
                setLoaderId('cdn_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/Trinet/ConnectionSettings.js":
/*!**************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/Trinet/ConnectionSettings.js ***!
  \**************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      username: '',
      password: '',
      account_number: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("b", {
        children: "Note!"
      }), " You must have a Trinet account to use this application. If you do not have one then", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("a", {
        href: "http://trinettransportation.wufoo.com/forms/opening-an-account/",
        target: "_blank",
        rel: "noreferrer",
        children: ["register online", ' ']
      }), "for Trinet account."]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Thumbnail, {
          source: "../../images/trinet.png",
          alt: "Trinet",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          condensed: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.username,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                username: value
              }));
            },
            label: "Username",
            type: "text",
            requiredIndicator: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
            value: settingsState.password,
            onChange: function onChange(value) {
              return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                password: value
              }));
            },
            label: "Password",
            type: "password",
            requiredIndicator: true
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.TextField, {
          label: "Account number"
          // type='number'
          // min={1}
          ,
          value: settingsState.account_number,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              account_number: value
            }));
          },
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
            className: "btns-div",
            style: btnStyles,
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_test",
              onClick: function onClick() {
                setLoaderId('trinet_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'trinet_test',
              children: "Test Connection"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Button, {
              primary: true,
              id: "cdn_save",
              onClick: function onClick() {
                setLoaderId('trinet_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'trinet_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Spinner, {})
  });
}
var btnStyles = {
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  marginTop: '5px'
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/USPS/ConnectionSettings.js":
/*!************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/USPS/ConnectionSettings.js ***!
  \************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }








function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: ''
    }),
    _useState2 = _slicedToArray(_useState, 2),
    settingsState = _useState2[0],
    setSettingsState = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(),
    _useState4 = _slicedToArray(_useState3, 2),
    loaderId = _useState4[0],
    setLoaderId = _useState4[1];
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
    }
  }, [connectionSettings]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    var _submitHandler = submitHandler(settingsState, testType),
      settings = _submitHandler.settings,
      error = _submitHandler.error,
      message = _submitHandler.message;
    if (error) {
      dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
      setTimeout(function () {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
      }, 3000);
      return;
    }
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(settings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [submitHandler, settingsState, dispatch, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route]);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.Thumbnail, {
          source: "../../images/usps.png",
          alt: "USPS",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.FormLayout, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.TextField, {
          value: settingsState.nickname,
          onChange: function onChange(value) {
            return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
              nickname: value
            }));
          },
          label: "Nickname",
          type: "text",
          requiredIndicator: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.Button, {
              primary: true,
              id: "cdn_save",
              onClick: function onClick() {
                setLoaderId('cdn_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'cdn_save',
              children: "Save Settings"
            })
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.Spinner, {})
  });
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/UpsSmall/ConnectionSettings.js":
/*!****************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/UpsSmall/ConnectionSettings.js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react_redux__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-redux */ "./node_modules/react-redux/es/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Banner/Banner.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Thumbnail/Thumbnail.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Form/Form.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Button/Button.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Spinner/Spinner.js");
/* harmony import */ var _Actions_Providers__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../Actions/Providers */ "./resources/js/src/Actions/Providers.js");
/* harmony import */ var _Actions_Locations__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../Actions/Locations */ "./resources/js/src/Actions/Locations.js");
/* harmony import */ var _Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./../../../Hooks/useSubmit */ "./resources/js/src/Hooks/useSubmit.js");
/* harmony import */ var _ShopifyShipping__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./ShopifyShipping */ "./resources/js/src/components/installed_providers/UpsSmall/ShopifyShipping.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
function _iterableToArrayLimit(arr, i) { var _i = null == arr ? null : "undefined" != typeof Symbol && arr[Symbol.iterator] || arr["@@iterator"]; if (null != _i) { var _s, _e, _x, _r, _arr = [], _n = !0, _d = !1; try { if (_x = (_i = _i.call(arr)).next, 0 === i) { if (Object(_i) !== _i) return; _n = !1; } else for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = !0) { ; } } catch (err) { _d = !0, _e = err; } finally { try { if (!_n && null != _i["return"] && (_r = _i["return"](), Object(_r) !== _r)) return; } finally { if (_d) throw _e; } } return _arr; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }










var shopifyShippingInitialState = {
  discounts: {
    domestic_services: {
      '01_p': '42.0',
      '13_p': '42.0',
      '02_p': '42.0',
      '12_p': '30.0',
      '12_c': '10.63',
      '03_p': '10.0',
      '03_c': '7.57'
    },
    international_services: {
      '07_p': '46.0',
      '65_p': '46.0',
      '08_p': '46.0',
      '11_p': '13.0',
      '11_c': '19.96'
    }
  },
  shopify_plan: '1'
};
function ConnectionSettinngs() {
  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('1'),
    _useState2 = _slicedToArray(_useState, 2),
    setSourceOfUpsRates = _useState2[1];
  var _useState3 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
      nickname: '',
      account_number: '',
      username: '',
      password: '',
      api_access_key: ''
    }),
    _useState4 = _slicedToArray(_useState3, 2),
    settingsState = _useState4[0],
    setSettingsState = _useState4[1];
  var _useState5 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(shopifyShippingInitialState),
    _useState6 = _slicedToArray(_useState5, 2),
    shopifyShipping = _useState6[0],
    setShopifyShipping = _useState6[1];
  var _useState7 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''),
    _useState8 = _slicedToArray(_useState7, 2),
    loaderId = _useState8[0],
    setLoaderId = _useState8[1];
  var _useState9 = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(1),
    _useState10 = _slicedToArray(_useState9, 2),
    formType = _useState10[0],
    setFormType = _useState10[1];
  var submitHandler = (0,_Hooks_useSubmit__WEBPACK_IMPORTED_MODULE_4__["default"])();
  var dispatch = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useDispatch)();
  var _useSelector = (0,react_redux__WEBPACK_IMPORTED_MODULE_1__.useSelector)(function (state) {
      return state.app;
    }),
    connectionSettings = _useSelector.connectionSettings,
    providerRoute = _useSelector.providerRoute,
    alertMessageType = _useSelector.alertMessageType,
    shopOrigin = _useSelector.shopOrigin;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(function () {
    if (connectionSettings) {
      setSettingsState(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
      setShopifyShipping(function (prevState) {
        return _objectSpread(_objectSpread({}, prevState), connectionSettings);
      });
      setFormType(connectionSettings.rate_source || 1);
      setSourceOfUpsRates(connectionSettings.rate_source + ''.toString() || '1');
    }
  }, [connectionSettings]);
  var saveShopifyShippingSettings = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(_objectSpread(_objectSpread(_objectSpread(_objectSpread({}, settingsState), connectionSettings), shopifyShipping), {}, {
      rate_source: 2,
      installed_provider_id: providerRoute.installed_provider_id,
      action: 'edit_provider',
      store_url: shopOrigin,
      provider_id: providerRoute.id
    }), providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
  }, [connectionSettings, dispatch, providerRoute.id, providerRoute.installed_provider_id, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route, settingsState, shopOrigin, shopifyShipping]);
  var handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (testType) {
    if (formType === 1) {
      var _submitHandler = submitHandler(settingsState, testType),
        settings = _submitHandler.settings,
        error = _submitHandler.error,
        message = _submitHandler.message;
      if (error) {
        dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(true, message, 'error'));
        setTimeout(function () {
          dispatch((0,_Actions_Locations__WEBPACK_IMPORTED_MODULE_3__.dispatchAlert)(false, message, 'error'));
        }, 3000);
        return;
      }
      dispatch((0,_Actions_Providers__WEBPACK_IMPORTED_MODULE_2__.saveProviderConnectionSettings)(_objectSpread(_objectSpread(_objectSpread(_objectSpread({}, shopifyShipping), connectionSettings), settings), {}, {
        rate_source: 1
      }), providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route));
    } else if (formType === 2) {
      saveShopifyShippingSettings();
    }
  }, [formType, submitHandler, settingsState, dispatch, shopifyShipping, connectionSettings, providerRoute === null || providerRoute === void 0 ? void 0 : providerRoute.route, saveShopifyShippingSettings]);
  var restoreShopifySValues = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function () {
    setShopifyShipping(function (prevState) {
      return _objectSpread(_objectSpread({}, shopifyShippingInitialState), {}, {
        shopify_plan: prevState.shopify_plan
      });
    });
  }, []);
  return connectionSettings ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_7__.Banner, {
      status: "info",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("b", {
        children: "Note! "
      }), formType === 1 ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.Fragment, {
        children: ["You must have a UPS Small account to use this application. If you do not have one contact UPS at 800-742-5877 or", ' ', /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("a", {
          href: "www.ups.com/one-to-one/login",
          target: "_blank",
          rel: "noreferrer",
          children: "register online."
        })]
      }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.Fragment, {
        children: "You must have a UPS account or be using UPS through Shopify Shipping to use this app."
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
      className: 'row align-items-center mt-3',
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
        style: {
          marginLeft: '2rem'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_8__.Thumbnail, {
          source: "../../images/ups-small.png",
          alt: "UPS Small",
          size: "large"
        })
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("br", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_9__.Form, {
      onSubmit: handleSubmit,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
        children: [formType === 1 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.Fragment, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout, {
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.TextField, {
              value: settingsState.nickname,
              onChange: function onChange(value) {
                return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                  nickname: value
                }));
              },
              label: "Nickname",
              type: "text",
              requiredIndicator: true
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.TextField, {
              value: settingsState.account_number,
              onChange: function onChange(value) {
                return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                  account_number: value
                }));
              },
              label: "Account number",
              type: "text",
              requiredIndicator: true
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout.Group, {
              condensed: true,
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.TextField, {
                value: settingsState.username,
                onChange: function onChange(value) {
                  return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                    username: value
                  }));
                },
                label: "Username",
                type: "text",
                requiredIndicator: true
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.TextField, {
                value: settingsState.password,
                onChange: function onChange(value) {
                  return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                    password: value
                  }));
                },
                label: "Password",
                type: "password",
                requiredIndicator: true
              })]
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_11__.TextField, {
              value: settingsState.api_access_key,
              onChange: function onChange(value) {
                return setSettingsState(_objectSpread(_objectSpread({}, settingsState), {}, {
                  api_access_key: value
                }));
              },
              label: "API access key",
              type: "text",
              requiredIndicator: true
            })]
          })
        }), formType === 2 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_ShopifyShipping__WEBPACK_IMPORTED_MODULE_5__["default"], {
            state: shopifyShipping,
            handleChange: setShopifyShipping
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_10__.FormLayout.Group, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '5px'
            },
            children: [formType === 1 ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Button, {
              primary: true,
              id: "ups_test",
              onClick: function onClick() {
                setLoaderId('ups_test');
                handleSubmit(1);
              },
              loading: alertMessageType === 'loading' && loaderId === 'ups_test',
              children: "Test Connection"
            }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Button, {
              primary: true,
              id: "ups_default",
              onClick: function onClick() {
                setLoaderId('ups_default');
                restoreShopifySValues();
              },
              loading: alertMessageType === 'loading' && loaderId === 'ups_default',
              children: "Restore shopify discounts"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("span", {
              style: {
                display: 'inline-block',
                width: '5px'
              },
              children: ' '
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_12__.Button, {
              primary: true,
              id: "cdn_save",
              onClick: function onClick() {
                setLoaderId('ups_save');
                handleSubmit(null);
              },
              loading: alertMessageType === 'loading' && loaderId === 'ups_save',
              children: "Save Settings"
            })]
          })
        })]
      })
    })]
  }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
    style: {
      textAlign: 'center'
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_13__.Spinner, {})
  });
}

/* const selectStyles = {
	marginBottom: '20px !important',
} */

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (/*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.memo)(ConnectionSettinngs));

/***/ }),

/***/ "./resources/js/src/components/installed_providers/UpsSmall/ShopifyShipping.js":
/*!*************************************************************************************!*\
  !*** ./resources/js/src/components/installed_providers/UpsSmall/ShopifyShipping.js ***!
  \*************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/FormLayout/FormLayout.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Select/Select.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Stack/Stack.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/Heading/Heading.js");
/* harmony import */ var _shopify_polaris__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @shopify/polaris */ "./node_modules/@shopify/polaris/dist/esm/components/TextField/TextField.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
function _typeof(obj) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) { return typeof obj; } : function (obj) { return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }, _typeof(obj); }
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { _defineProperty(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }




var domestic_services = [{
    label: 'Next Day Air discount (%)',
    index: '01_p',
    value: '42.0'
  }, {
    label: 'Next Day Air Saver discount (%)',
    index: '13_p',
    value: '42.0'
  }, {
    label: '2nd Day Air discount (%)',
    index: '02_p',
    value: '42.0'
  }, {
    label: '3 Day Select discount (%)',
    index: '12_p',
    value: '30.0'
  }, {
    label: '3 Day Select minimum ($)',
    index: '12_c',
    value: '10.63'
  }, {
    label: 'Ground discount (%)',
    index: '03_p',
    value: '10.0'
  }, {
    label: 'Ground minimum ($)',
    index: '03_c',
    value: '7.57'
  }],
  international_services = [{
    label: 'Worldwide Express discount (%)',
    index: '07_p',
    value: '46.0'
  }, {
    label: 'Worldwide Saver discount (%)',
    index: '65_p',
    value: '46.0'
  }, {
    label: 'World Expedited discount (%)',
    index: '08_p',
    value: '46.0'
  }, {
    label: 'Standard to Canada discount (%)',
    index: '11_p',
    value: '13.0'
  }, {
    label: 'Standard to Canada minimum ($)',
    index: '11_c',
    value: '19.96'
  }];
var options = [{
  label: 'Basic',
  value: '1'
}, {
  label: 'Shopify',
  value: '2'
}, {
  label: 'Advanced',
  value: '3'
}];
var ShopifyShipping = function ShopifyShipping(_ref) {
  var state = _ref.state,
    handleChange = _ref.handleChange;
  var handleStateChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (index, value, service_type) {
    handleChange(function (prevState) {
      var _prevState$discounts;
      return _objectSpread(_objectSpread({}, prevState), {}, {
        discounts: _objectSpread(_objectSpread({}, prevState.discounts), {}, _defineProperty({}, service_type, _objectSpread(_objectSpread({}, prevState === null || prevState === void 0 ? void 0 : (_prevState$discounts = prevState.discounts) === null || _prevState$discounts === void 0 ? void 0 : _prevState$discounts[service_type]), {}, _defineProperty({}, index, value))))
      });
    });
  }, [handleChange]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.FormLayout, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_3__.Select, {
      label: "Shopify plan",
      options: options,
      value: state.shopify_plan || options[0].value,
      onChange: function onChange(opt) {
        return handleChange(function (prevState) {
          return _objectSpread(_objectSpread({}, prevState), {}, {
            shopify_plan: opt
          });
        });
      }
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack, {
      distribution: "fillEvenly",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack.Item, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack, {
            alignment: "center",
            distribution: "equalSpacing",
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Heading, {
              element: "h2",
              children: "Domestic Services:"
            })
          }), domestic_services.map(function (ds) {
            var _state$discounts, _state$discounts$dome;
            return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack, {
              alignment: "center",
              distribution: "equalSpacing",
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack.Item, {
                children: ds.label
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack.Item, {
                children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.TextField, {
                  type: "number",
                  step: "0.01",
                  value: (state === null || state === void 0 ? void 0 : (_state$discounts = state.discounts) === null || _state$discounts === void 0 ? void 0 : (_state$discounts$dome = _state$discounts.domestic_services) === null || _state$discounts$dome === void 0 ? void 0 : _state$discounts$dome[ds.index]) || ds.value,
                  onChange: function onChange(value) {
                    return handleStateChange(ds.index, value, 'domestic_services');
                  }
                })
              })]
            });
          })]
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack.Item, {
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_2__.FormLayout, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack, {
            alignment: "center",
            distribution: "equalSpacing",
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_5__.Heading, {
              element: "h2",
              children: "International Services:"
            })
          }), international_services.map(function (is) {
            var _state$discounts2, _state$discounts2$int;
            return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack, {
              alignment: "center",
              distribution: "equalSpacing",
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack.Item, {
                children: is.label
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_4__.Stack.Item, {
                children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_shopify_polaris__WEBPACK_IMPORTED_MODULE_6__.TextField, {
                  type: "number",
                  step: "0.01",
                  value: (state === null || state === void 0 ? void 0 : (_state$discounts2 = state.discounts) === null || _state$discounts2 === void 0 ? void 0 : (_state$discounts2$int = _state$discounts2.international_services) === null || _state$discounts2$int === void 0 ? void 0 : _state$discounts2$int[is.index]) || is.value,
                  onChange: function onChange(value) {
                    return handleStateChange(is.index, value, 'international_services');
                  }
                })
              })]
            });
          })]
        })
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ShopifyShipping);

/***/ }),

/***/ "./resources/js/src/utils/ProviderComponent.js":
/*!*****************************************************!*\
  !*** ./resources/js/src/utils/ProviderComponent.js ***!
  \*****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "providerComponent": () => (/* binding */ providerComponent)
/* harmony export */ });
/* harmony import */ var _components_installed_providers_CDN_ConnectionSettings__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../components/installed_providers/CDN/ConnectionSettings */ "./resources/js/src/components/installed_providers/CDN/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_Fedex_ConnectionSettings__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../components/installed_providers/Fedex/ConnectionSettings */ "./resources/js/src/components/installed_providers/Fedex/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_GainConsulting_ConnectionSettings__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../components/installed_providers/GainConsulting/ConnectionSettings */ "./resources/js/src/components/installed_providers/GainConsulting/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_Estes_ConnectionSettings__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../components/installed_providers/Estes/ConnectionSettings */ "./resources/js/src/components/installed_providers/Estes/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_FedexSmall_ConnectionSettings__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../components/installed_providers/FedexSmall/ConnectionSettings */ "./resources/js/src/components/installed_providers/FedexSmall/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_Saia_ConnectionSettings__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../components/installed_providers/Saia/ConnectionSettings */ "./resources/js/src/components/installed_providers/Saia/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_DayLight_ConnectionSettings__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../components/installed_providers/DayLight/ConnectionSettings */ "./resources/js/src/components/installed_providers/DayLight/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_TQL_ConnectionSettings__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../components/installed_providers/TQL/ConnectionSettings */ "./resources/js/src/components/installed_providers/TQL/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_FreightQuoteLtl_ConnectionSettings__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../components/installed_providers/FreightQuoteLtl/ConnectionSettings */ "./resources/js/src/components/installed_providers/FreightQuoteLtl/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_Trinet_ConnectionSettings__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../components/installed_providers/Trinet/ConnectionSettings */ "./resources/js/src/components/installed_providers/Trinet/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_Redhawk_ConnectionSettings__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../components/installed_providers/Redhawk/ConnectionSettings */ "./resources/js/src/components/installed_providers/Redhawk/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_EchoLogistics_ConnectionSettings__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../components/installed_providers/EchoLogistics/ConnectionSettings */ "./resources/js/src/components/installed_providers/EchoLogistics/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_UpsSmall_ConnectionSettings__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ../components/installed_providers/UpsSmall/ConnectionSettings */ "./resources/js/src/components/installed_providers/UpsSmall/ConnectionSettings.js");
/* harmony import */ var _components_installed_providers_USPS_ConnectionSettings__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ../components/installed_providers/USPS/ConnectionSettings */ "./resources/js/src/components/installed_providers/USPS/ConnectionSettings.js");
/* harmony import */ var _Constants_constants__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ../Constants/constants */ "./resources/js/src/Constants/constants.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! react/jsx-runtime */ "./node_modules/react/jsx-runtime.js");
















var providerComponent = function providerComponent(slug) {
  var providerComponents = [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_Fedex_ConnectionSettings__WEBPACK_IMPORTED_MODULE_1__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_GainConsulting_ConnectionSettings__WEBPACK_IMPORTED_MODULE_2__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_CDN_ConnectionSettings__WEBPACK_IMPORTED_MODULE_0__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_Estes_ConnectionSettings__WEBPACK_IMPORTED_MODULE_3__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_FedexSmall_ConnectionSettings__WEBPACK_IMPORTED_MODULE_4__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_Saia_ConnectionSettings__WEBPACK_IMPORTED_MODULE_5__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_DayLight_ConnectionSettings__WEBPACK_IMPORTED_MODULE_6__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_TQL_ConnectionSettings__WEBPACK_IMPORTED_MODULE_7__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_FreightQuoteLtl_ConnectionSettings__WEBPACK_IMPORTED_MODULE_8__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_Trinet_ConnectionSettings__WEBPACK_IMPORTED_MODULE_9__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_Redhawk_ConnectionSettings__WEBPACK_IMPORTED_MODULE_10__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_EchoLogistics_ConnectionSettings__WEBPACK_IMPORTED_MODULE_11__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_UpsSmall_ConnectionSettings__WEBPACK_IMPORTED_MODULE_12__["default"], {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_15__.jsx)(_components_installed_providers_USPS_ConnectionSettings__WEBPACK_IMPORTED_MODULE_13__["default"], {})];
  return providerComponents[Object.values(_Constants_constants__WEBPACK_IMPORTED_MODULE_14__["default"]).indexOf(slug)];
};

/***/ }),

/***/ "./node_modules/@shopify/polaris-icons/dist/icons/EnableSelectionMinor.svg.mjs":
/*!*************************************************************************************!*\
  !*** ./node_modules/@shopify/polaris-icons/dist/icons/EnableSelectionMinor.svg.mjs ***!
  \*************************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "S": () => (/* binding */ SvgEnableSelectionMinor)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");


var SvgEnableSelectionMinor = function SvgEnableSelectionMinor(props) {
  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("svg", Object.assign({
    viewBox: "0 0 20 20"
  }, props), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement("path", {
    fillRule: "evenodd",
    d: "M4.5 3a1.5 1.5 0 0 0-1.5 1.5v11a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-11a1.5 1.5 0 0 0-1.5-1.5h-11zm9.207 5.707a1 1 0 0 0-1.414-1.414l-3.293 3.293-1.293-1.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4z"
  }));
};




/***/ })

}]);